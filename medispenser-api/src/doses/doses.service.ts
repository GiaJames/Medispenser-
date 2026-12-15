import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EntityManager } from "@mikro-orm/postgresql";

import { User, UserRole } from "../users/user.entity";
import { Medication } from "../medications/medication.entity";
import { CaregiverPatient } from "../caregivers/caregiver-patient.entity";
import { DoseEvent } from "./dose-event.entity";

export const GRACE_PERIOD_MS = 30 * 60 * 1000;

@Injectable()
export class DosesService {
  constructor(private readonly em: EntityManager) {}

  isMissed(dose: DoseEvent, now = new Date()) {
    return (
      dose.taken === false &&
      now.getTime() >=
        dose.scheduledAt.getTime() + GRACE_PERIOD_MS
    );
  }

  getDoseStatus(dose: DoseEvent, now = new Date()) {
    if (dose.taken) return "taken";
    if (this.isMissed(dose, now)) return "missed";
    return "pending";
  }

  private parseScheduledAt(scheduledTime: string) {
    let hours: number;
    let minutes: number;
    const twelveHour =
      /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(
        scheduledTime.trim(),
      );

    if (twelveHour) {
      hours = Number(twelveHour[1]) % 12;
      if (twelveHour[3].toUpperCase() === "PM") {
        hours += 12;
      }
      minutes = Number(twelveHour[2]);
    } else {
      const twentyFourHour =
        /^(\d{1,2}):(\d{2})$/.exec(
          scheduledTime.trim(),
        );
      if (!twentyFourHour) return null;
      hours = Number(twentyFourHour[1]);
      minutes = Number(twentyFourHour[2]);
    }

    if (
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null;
    }

    const scheduledAt = new Date();
    scheduledAt.setHours(hours, minutes, 0, 0);
    return scheduledAt;
  }

  async createScheduledDose(medication: Medication) {
    const scheduledAt = this.parseScheduledAt(
      medication.scheduledTime,
    );

    if (!scheduledAt) {
      throw new BadRequestException(
        "Medication scheduled time is invalid.",
      );
    }

    const startOfDay = new Date(scheduledAt);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(scheduledAt);
    endOfDay.setHours(23, 59, 59, 999);

    const existing = await this.em.findOne(
      DoseEvent,
      {
        patientId: medication.patientId,
        medicationId: medication.id,
        scheduledAt: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      },
    );

    if (existing) return existing;

    const dose = this.em.create(DoseEvent, {
      patientId: medication.patientId,
      medicationId: medication.id,
      scheduledAt,
      taken: false,
      takenAt: null,
      dispensedAt: null,
      createdAt: new Date(),
    });

    await this.em.persist(dose).flush();
    return dose;
  }

  private async requirePatient(userId: number) {
    const patient = await this.em.findOne(User, {
      id: userId,
    });
    if (!patient) throw new NotFoundException("User not found.");
    if (patient.role !== UserRole.PATIENT) {
      throw new BadRequestException(
        "This account is not a patient account.",
      );
    }
    return patient;
  }

  private async requireConnectedPatient(caregiverId: number) {
    const caregiver = await this.em.findOne(User, {
      id: caregiverId,
    });
    if (!caregiver) {
      throw new NotFoundException("Caregiver account not found.");
    }
    if (caregiver.role !== UserRole.CAREGIVER) {
      throw new BadRequestException(
        "This account is not a caregiver account.",
      );
    }

    const connection = await this.em.findOne(
      CaregiverPatient,
      { caregiverId },
    );
    if (!connection) {
      throw new NotFoundException(
        "No patient is connected to this caregiver account.",
      );
    }

    return connection;
  }

  private async getDoseRows(patientId: number) {
    const medications = await this.em.find(Medication, {
      patientId,
    });
    for (const medication of medications) {
      await this.createScheduledDose(medication);
    }

    const doses = await this.em.find(
      DoseEvent,
      { patientId },
      { orderBy: { scheduledAt: "ASC" } },
    );
    const names = new Map(
      medications.map((medication) => [
        medication.id,
        medication.name,
      ]),
    );

    return doses.map((dose) => ({
      id: dose.id,
      patientId: dose.patientId,
      medicationId: dose.medicationId,
      medicationName:
        names.get(dose.medicationId) ?? "Unknown medication",
      scheduledAt: dose.scheduledAt,
      taken: dose.taken,
      takenAt: dose.takenAt,
      dispensedAt: dose.dispensedAt,
      status: this.getDoseStatus(dose),
    }));
  }

  async getPatientDoses(userId: number) {
    await this.requirePatient(userId);
    return this.getDoseRows(userId);
  }

  async markTaken(userId: number, doseId: number) {
    await this.requirePatient(userId);
    const dose = await this.em.findOne(DoseEvent, {
      id: doseId,
      patientId: userId,
    });
    if (!dose) {
      throw new NotFoundException("Dose event not found.");
    }

    dose.taken = true;
    dose.takenAt = new Date();
    await this.em.flush();
    return {
      id: dose.id,
      patientId: dose.patientId,
      medicationId: dose.medicationId,
      scheduledAt: dose.scheduledAt,
      taken: dose.taken,
      takenAt: dose.takenAt,
      dispensedAt: dose.dispensedAt,
      status: this.getDoseStatus(dose),
    };
  }

  async recordDispense(
    medicationId: number,
    dispensedAt = new Date(),
  ) {
    const medication = await this.em.findOne(Medication, {
      id: medicationId,
    });
    if (!medication) return null;

    const now = dispensedAt;
    let dose = await this.em.findOne(
      DoseEvent,
      {
        medicationId,
        scheduledAt: { $lte: now },
      },
      { orderBy: { scheduledAt: "DESC" } },
    );

    if (!dose) {
      dose = await this.createScheduledDose(medication);
    }

    dose.dispensedAt = dispensedAt;
    await this.em.flush();
    return dose;
  }

  async getCaregiverDoses(caregiverId: number) {
    const connection =
      await this.requireConnectedPatient(caregiverId);
    return this.getDoseRows(connection.patientId);
  }

  async getCaregiverAdherence(caregiverId: number) {
    const connection =
      await this.requireConnectedPatient(caregiverId);
    const now = new Date();
    const doses = await this.em.find(
      DoseEvent,
      { patientId: connection.patientId },
      { orderBy: { scheduledAt: "ASC" } },
    );

    let takenDoses = 0;
    let missedDoses = 0;
    let pendingDoses = 0;
    let consecutiveMissedDoses = 0;

    for (const dose of doses) {
      const status = this.getDoseStatus(dose, now);
      if (status === "taken") {
        takenDoses++;
        consecutiveMissedDoses = 0;
      } else if (status === "missed") {
        missedDoses++;
        consecutiveMissedDoses++;
      } else {
        pendingDoses++;
      }
    }

    const completedDoses = takenDoses + missedDoses;
    const adherencePercentage =
      completedDoses === 0
        ? 0
        : Math.round((takenDoses / completedDoses) * 100);

    return {
      totalCompletedDoses: completedDoses,
      takenDoses,
      missedDoses,
      pendingDoses,
      adherencePercentage,
      consecutiveMissedDoses,
    };
  }

  async getMissedDoseAlerts(caregiverId: number) {
    const connection =
      await this.requireConnectedPatient(caregiverId);
    if (!connection.missedDoseAlerts) return [];

    const now = new Date();
    const doses = await this.em.find(
      DoseEvent,
      { patientId: connection.patientId },
      { orderBy: { scheduledAt: "ASC" } },
    );

    return doses
      .filter((dose) => this.isMissed(dose, now))
      .map((dose) => ({
        id: dose.id,
        medicationId: dose.medicationId,
        scheduledAt: dose.scheduledAt,
        taken: dose.taken,
        takenAt: dose.takenAt,
        dispensedAt: dose.dispensedAt,
        status: "missed",
      }));
  }
}
