import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { EntityManager } from "@mikro-orm/postgresql";

import {
  User,
  UserRole,
} from "../users/user.entity";

import { Medication } from "../medications/medication.entity";

import { CaregiverPatient } from "./caregiver-patient.entity";
import { DosesService } from "../doses/doses.service";
import * as argon2 from "argon2";

@Injectable()
export class CaregiversService {
  constructor(
    private readonly em: EntityManager,
    private readonly dosesService: DosesService,
  ) {}

  async connectPatient(
    caregiverId: number,
    data: {
      patientEmail: string;
      patientPassword: string;
      relationship?: string;
    },
  ) {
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

    if (!data.patientEmail || !data.patientPassword) {
      throw new BadRequestException(
        "Patient email and password are required.",
      );
    }

    const patient = await this.em.findOne(User, {
      email: data.patientEmail.trim().toLowerCase(),
    });

    if (!patient) {
      throw new NotFoundException(
        "No patient account was found with that email.",
      );
    }

    if (patient.role !== UserRole.PATIENT) {
      throw new BadRequestException(
        "The selected account is not a patient account.",
      );
    }

    const passwordMatches = await argon2.verify(
      patient.passwordHash,
      data.patientPassword,
    );

    if (!passwordMatches) {
      throw new BadRequestException(
        "The patient email or password is incorrect.",
      );
    }

    const existingConnection =
      await this.em.findOne(CaregiverPatient, {
        caregiverId,
        patientId: patient.id,
      });

    if (existingConnection) {
      throw new BadRequestException(
        "This patient is already connected to your caregiver account.",
      );
    }

    const connection = this.em.create(CaregiverPatient, {
      caregiverId,
      patientId: patient.id,
      relationship: data.relationship?.trim() || null,
      missedDoseAlerts: true,
      dispenseAlerts: true,
      refillAlerts: true,
      createdAt: new Date(),
    });

    await this.em.persist(connection).flush();

    caregiver.setupComplete = true;
    await this.em.flush();

    return {
      message: "Patient connected successfully.",
      patient: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        relationship: connection.relationship,
      },
    };
  }

  async completeSetup(
    caregiverId: number,
    data: {
      patientEmail: string;
      relationship?: string;

      notifications?: {
        missedDoseAlerts?: boolean;
        dispenseAlerts?: boolean;
        refillAlerts?: boolean;
      };
    },
  ) {
    const caregiver =
      await this.em.findOne(User, {
        id: caregiverId,
      });

    if (!caregiver) {
      throw new NotFoundException(
        "Caregiver account not found.",
      );
    }

    if (
      caregiver.role !==
      UserRole.CAREGIVER
    ) {
      throw new BadRequestException(
        "This account is not a caregiver account.",
      );
    }

    const patient =
      await this.em.findOne(User, {
        email: data.patientEmail,
      });

    if (!patient) {
      throw new NotFoundException(
        "No patient account was found with that email.",
      );
    }

    if (
      patient.role !==
      UserRole.PATIENT
    ) {
      throw new BadRequestException(
        "The selected account is not a patient account.",
      );
    }

    const existing =
      await this.em.findOne(
        CaregiverPatient,
        {
          caregiverId,
          patientId: patient.id,
        },
      );

    if (existing) {
      throw new BadRequestException(
        "This patient is already connected to your caregiver account.",
      );
    }

    const connection =
      this.em.create(
        CaregiverPatient,
        {
          caregiverId,

          patientId:
            patient.id,

          relationship:
            data.relationship,

          missedDoseAlerts:
            data.notifications
              ?.missedDoseAlerts ??
            true,

          dispenseAlerts:
            data.notifications
              ?.dispenseAlerts ??
            true,

          refillAlerts:
            data.notifications
              ?.refillAlerts ??
            true,

          createdAt:
            new Date(),
        },
      );

    await this.em.persist(
      connection,
    ).flush();

    caregiver.setupComplete = true;

    await this.em.flush();

    return {
      message:
        "Patient connected successfully.",

      patient: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
      },

      relationship:
        connection.relationship,
    };
  }

  private async getConnectedPatientId(
    caregiverId: number,
  ) {
    const caregiver =
      await this.em.findOne(User, {
        id: caregiverId,
      });

    if (!caregiver) {
      throw new NotFoundException(
        "Caregiver account not found.",
      );
    }

    if (
      caregiver.role !==
      UserRole.CAREGIVER
    ) {
      throw new BadRequestException(
        "This account is not a caregiver account.",
      );
    }

    const connection =
      await this.em.findOne(
        CaregiverPatient,
        {
          caregiverId,
        },
      );

    if (!connection) {
      throw new NotFoundException(
        "No patient is connected to this caregiver account.",
      );
    }

    return connection.patientId;
  }

  async getDashboard(
    caregiverId: number,
  ) {
    const caregiver =
      await this.em.findOne(User, {
        id: caregiverId,
      });

    if (!caregiver) {
      throw new NotFoundException(
        "Caregiver account not found.",
      );
    }

    const connection =
      await this.em.findOne(
        CaregiverPatient,
        {
          caregiverId,
        },
      );

    if (!connection) {
      return {
        caregiver: {
          id: caregiver.id,
          name: caregiver.name,
          email: caregiver.email,
        },

        patient: null,

        medications: [],

        notifications: null,
      };
    }

    const patient =
      await this.em.findOne(User, {
        id: connection.patientId,
      });

    if (!patient) {
      throw new NotFoundException(
        "Connected patient account could not be found.",
      );
    }

    const medications =
      await this.em.find(
        Medication,
        {
          patientId:
            patient.id,
        },
        {
          orderBy: {
            scheduledTime:
              "ASC",
          },
        },
      );

    return {
      caregiver: {
        id: caregiver.id,
        name: caregiver.name,
        email: caregiver.email,
      },

      patient: {
        id: patient.id,
        name: patient.name,
        email: patient.email,

        relationship:
          connection.relationship,
      },

      medications:
        medications.map(
          (medication) => ({
            id: medication.id,
            name: medication.name,

            dosageAmount:
              medication.dosageAmount,

            dosageUnit:
              medication.dosageUnit,

            scheduledTime:
              medication.scheduledTime,

            cartridgeSlot:
              medication.cartridgeSlot,

            countRemaining:
              medication.countRemaining,
          }),
        ),

      notifications: {
        missedDoseAlerts:
          connection.missedDoseAlerts,

        dispenseAlerts:
          connection.dispenseAlerts,

        refillAlerts:
          connection.refillAlerts,
      },
    };
  }

  async getMedications(
    caregiverId: number,
  ) {
    const patientId =
      await this.getConnectedPatientId(
        caregiverId,
      );

    return this.em.find(
      Medication,
      {
        patientId,
      },
      {
        orderBy: {
          scheduledTime:
            "ASC",
        },
      },
    );
  }

  async addMedication(
    caregiverId: number,
    data: {
      name: string;
      dosageAmount: number;
      dosageUnit: string;
      scheduledTime: string;
      countRemaining: number;
      cartridgeSlot?: number | null;
    },
  ) {
    const patientId =
      await this.getConnectedPatientId(
        caregiverId,
      );

    if (
      !data.name ||
      !data.scheduledTime
    ) {
      throw new BadRequestException(
        "Medication name and scheduled time are required.",
      );
    }

    const medication =
      this.em.create(
        Medication,
        {
          patientId,

          name:
            data.name,

          dosageAmount:
            Number(
              data.dosageAmount,
            ),

          dosageUnit:
            data.dosageUnit,

          scheduledTime:
            data.scheduledTime,

          countRemaining:
            Math.max(
              0,
              Number(
                data.countRemaining ?? 0,
              ),
            ),

          cartridgeSlot:
            Number(
              data.countRemaining ?? 0,
            ) > 0 &&
            data.cartridgeSlot != null &&
            Number(data.cartridgeSlot) >= 1 &&
            Number(data.cartridgeSlot) <= 8
              ? Number(data.cartridgeSlot)
              : null,

          createdAt:
            new Date(),
        },
      );

    await this.em.persist(
      medication,
    ).flush();
    await this.dosesService.createScheduledDose(
      medication,
    );

    return medication;
  }

  async updateMedication(
    caregiverId: number,
    medicationId: number,
    data: {
      name?: string;
      dosageAmount?: number;
      dosageUnit?: string;
      scheduledTime?: string;
      countRemaining?: number;
      cartridgeSlot?: number | null;
    },
  ) {
    const patientId =
      await this.getConnectedPatientId(
        caregiverId,
      );

    const medication =
      await this.em.findOne(
        Medication,
        {
          id:
            medicationId,

          patientId,
        },
      );

    if (!medication) {
      throw new NotFoundException(
        "Medication not found for the connected patient.",
      );
    }

    if (
      data.name !==
      undefined
    ) {
      medication.name =
        data.name;
    }

    if (
      data.dosageAmount !==
      undefined
    ) {
      medication.dosageAmount =
        Number(
          data.dosageAmount,
        );
    }

    if (
      data.dosageUnit !==
      undefined
    ) {
      medication.dosageUnit =
        data.dosageUnit;
    }

    if (
      data.scheduledTime !==
      undefined
    ) {
      medication.scheduledTime =
        data.scheduledTime;
    }

    if (
      data.countRemaining !==
      undefined
    ) {
      medication.countRemaining =
        Math.max(
          0,
          Number(
            data.countRemaining,
          ),
        );
    }

    if (medication.countRemaining <= 0) {
      medication.cartridgeSlot = null;
    } else if (data.cartridgeSlot !== undefined) {
      const cartridgeSlot = Number(data.cartridgeSlot);
      medication.cartridgeSlot =
        data.cartridgeSlot != null &&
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
    caregiverId: number,
    medicationId: number,
  ) {
    const patientId =
      await this.getConnectedPatientId(
        caregiverId,
      );

    const medication =
      await this.em.findOne(
        Medication,
        {
          id:
            medicationId,

          patientId,
        },
      );

    if (!medication) {
      throw new NotFoundException(
        "Medication not found for the connected patient.",
      );
    }

    await this.em.remove(
      medication,
    ).flush();

    return {
      message:
        "Medication deleted successfully.",
    };
  }
}