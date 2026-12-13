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

@Injectable()
export class CaregiversService {
  constructor(
    private readonly em: EntityManager,
  ) {}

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
}