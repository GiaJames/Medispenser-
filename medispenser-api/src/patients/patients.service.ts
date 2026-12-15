import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { EntityManager } from "@mikro-orm/postgresql";

import { PatientProfile } from "./patient-profile.entity";
import { Medication } from "../medications/medication.entity";
import { User } from "../users/user.entity";
import { DosesService } from "../doses/doses.service";

@Injectable()
export class PatientsService {
  constructor(
    private readonly em: EntityManager,
    private readonly dosesService: DosesService,
  ) {}

  async completeSetup(
    userId: number,
    data: {
      caregiver: {
        name: string;
        phone: string;
        relationship: string;
      } | null;

      medications: {
        name: string;
        dosageAmount: string | number;
        dosageUnit: string;
        scheduledTime: string;
        cartridgeSlot?: string | number | null;
        countRemaining: string | number;
      }[];

      reminders: {
        alertSound: string;
        volume: string;
        voiceReminders: boolean;
      };
    },
  ) {
    const user = await this.em.findOne(User, {
      id: userId,
    });

    if (!user) {
      throw new NotFoundException(
        "User not found.",
      );
    }

    if (!data.medications?.length) {
      throw new BadRequestException(
        "At least one medication is required.",
      );
    }

    let profile = await this.em.findOne(
      PatientProfile,
      {
        userId,
      },
    );

    if (!profile) {
      profile = this.em.create(
        PatientProfile,
        {
          userId,

          hasCaregiver:
            data.caregiver !== null,

          caregiverName:
            data.caregiver?.name,

          caregiverPhone:
            data.caregiver?.phone,

          caregiverRelationship:
            data.caregiver?.relationship,

          alertSound:
            data.reminders.alertSound,

          volume:
            data.reminders.volume,

          voiceReminders:
            data.reminders.voiceReminders,

          createdAt: new Date(),
        },
      );

      this.em.persist(profile);
    } else {
      profile.hasCaregiver =
        data.caregiver !== null;

      profile.caregiverName =
        data.caregiver?.name;

      profile.caregiverPhone =
        data.caregiver?.phone;

      profile.caregiverRelationship =
        data.caregiver?.relationship;

      profile.alertSound =
        data.reminders.alertSound;

      profile.volume =
        data.reminders.volume;

      profile.voiceReminders =
        data.reminders.voiceReminders;
    }

    for (const medicationData of data.medications) {
      const medication = this.em.create(
        Medication,
        {
          patientId: userId,

          name: medicationData.name,

          dosageAmount: Number(
            medicationData.dosageAmount,
          ),

          dosageUnit:
            medicationData.dosageUnit,

          scheduledTime:
            medicationData.scheduledTime,

          countRemaining: Math.max(
            0,
            Number(medicationData.countRemaining),
          ),

          cartridgeSlot:
            Number(medicationData.countRemaining) > 0 &&
            medicationData.cartridgeSlot !== undefined &&
            medicationData.cartridgeSlot !== null &&
            medicationData.cartridgeSlot !== "" &&
            Number(medicationData.cartridgeSlot) >= 1 &&
            Number(medicationData.cartridgeSlot) <= 8
              ? Number(medicationData.cartridgeSlot)
              : null,

          createdAt: new Date(),
        },
      );

      this.em.persist(medication);
    }

    user.setupComplete = true;

    await this.em.flush();

    const createdMedications = await this.em.find(
      Medication,
      { patientId: userId },
    );
    for (const medication of createdMedications) {
      await this.dosesService.createScheduledDose(medication);
    }

    return {
      message: "Patient setup completed.",
      setupComplete: true,
    };
  }

  async getDashboard(userId: number) {
    const user = await this.em.findOne(User, {
      id: userId,
    });

    if (!user) {
      throw new NotFoundException(
        "User not found.",
      );
    }

    const profile = await this.em.findOne(
      PatientProfile,
      {
        userId,
      },
    );

    const medications =
      await this.em.find(
        Medication,
        {
          patientId: userId,
        },
        {
          orderBy: {
            scheduledTime: "ASC",
          },
        },
      );

    return {
      patient: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        setupComplete:
          user.setupComplete,
      },

      caregiver:
        profile?.hasCaregiver
          ? {
              name:
                profile.caregiverName,
              phone:
                profile.caregiverPhone,
              relationship:
                profile.caregiverRelationship,
            }
          : null,

      medications: medications.map(
        (medication) => ({
          id: medication.id,

          name:
            medication.name,

          dosageAmount:
            medication.dosageAmount,

          dosageUnit:
            medication.dosageUnit,

          scheduledTime:
            medication.scheduledTime,

          countRemaining:
            medication.countRemaining,
        }),
      ),

      reminders: {
        alertSound:
          profile?.alertSound ??
          "Chime",

        volume:
          profile?.volume ??
          "Medium",

        voiceReminders:
          profile?.voiceReminders ??
          true,
      },
    };
  }

  async getMedications(userId: number) {
    const medications = await this.em.find(
      Medication,
      {
        patientId: userId,
      },
      {
        orderBy: {
          scheduledTime: "ASC",
        },
      },
    );

    return medications;
  }

  async addMedication(
    userId: number,
    data: {
      name: string;
      dosageAmount: number;
      dosageUnit: string;
      scheduledTime: string;
      cartridgeSlot?: string | number | null;
      countRemaining: number;
    },
  ) {
    if (!data.name || !data.scheduledTime) {
      throw new BadRequestException(
        "Medication name and scheduled time are required.",
      );
    }

    const count = Math.max(
      0,
      Number(data.countRemaining ?? 0),
    );

    const medication = this.em.create(
      Medication,
      {
        patientId: userId,
        name: data.name,
        dosageAmount: Number(data.dosageAmount),
        dosageUnit: data.dosageUnit,
        scheduledTime: data.scheduledTime,
        countRemaining: count,
        cartridgeSlot:
          count > 0 &&
          data.cartridgeSlot !== undefined &&
          data.cartridgeSlot !== null &&
          data.cartridgeSlot !== "" &&
          Number(data.cartridgeSlot) >= 1 &&
          Number(data.cartridgeSlot) <= 8
            ? Number(data.cartridgeSlot)
            : null,
        createdAt: new Date(),
      },
    );

    await this.em.persist(medication).flush();
    await this.dosesService.createScheduledDose(medication);

    if (data.scheduledTime !== undefined) {
      await this.dosesService.createScheduledDose(
        medication,
      );
    }

    return medication;
  }

  async updateMedication(
    userId: number,
    medicationId: number,
    data: {
      name?: string;
      dosageAmount?: number;
      dosageUnit?: string;
      scheduledTime?: string;
      countRemaining?: number;
      cartridgeSlot?: string | number | null;
    },
  ) {
    const medication = await this.em.findOne(
      Medication,
      {
        id: medicationId,
        patientId: userId,
      },
    );

    if (!medication) {
      throw new NotFoundException(
        "Medication not found.",
      );
    }

    if (data.name !== undefined) {
      medication.name = data.name;
    }

    if (data.dosageAmount !== undefined) {
      medication.dosageAmount =
        Number(data.dosageAmount);
    }

    if (data.dosageUnit !== undefined) {
      medication.dosageUnit =
        data.dosageUnit;
    }

    if (data.scheduledTime !== undefined) {
      medication.scheduledTime =
        data.scheduledTime;
    }

    if (data.countRemaining !== undefined) {
      medication.countRemaining =
        Math.max(
          0,
          Number(data.countRemaining),
        );
    }

    if (medication.countRemaining <= 0) {
      medication.cartridgeSlot = null;
    } else if (data.cartridgeSlot !== undefined) {
      const cartridgeSlot = Number(data.cartridgeSlot);
      medication.cartridgeSlot =
        data.cartridgeSlot !== null &&
        data.cartridgeSlot !== "" &&
        cartridgeSlot >= 1 &&
        cartridgeSlot <= 8
          ? cartridgeSlot
          : null;
    }

    this.em.persist(medication);
    await this.em.flush();
    if (data.scheduledTime !== undefined) {
      await this.dosesService.createScheduledDose(
        medication,
      );
    }

    return medication;
  }

  async deleteMedication(
    userId: number,
    medicationId: number,
  ) {
    const medication = await this.em.findOne(
      Medication,
      {
        id: medicationId,
        patientId: userId,
      },
    );

    if (!medication) {
      throw new NotFoundException(
        "Medication not found.",
      );
    }

    await this.em.remove(medication).flush();

    return {
      message: "Medication deleted successfully.",
    };
  }

  // --- NEW: used by the dispense route ---
  async findMedicationForUser(
    userId: number,
    medicationId: number,
  ) {
    return this.em.findOne(
      Medication,
      {
        id: medicationId,
        patientId: userId,
      },
    );
  }

  async getAllProfiles() {
    return this.em.find(PatientProfile, {});
  }

  async getAllMedications() {
    return this.em.find(Medication, {});
  }
}