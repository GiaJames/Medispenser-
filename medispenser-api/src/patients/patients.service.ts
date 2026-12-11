import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { EntityManager } from "@mikro-orm/postgresql";

import { PatientProfile } from "./patient-profile.entity";
import { Medication } from "../medications/medication.entity";
import { User } from "../users/user.entity";

@Injectable()
export class PatientsService {
  constructor(
    private readonly em: EntityManager,
  ) {}

  async completeSetup(
    userId: number,
    data: {
      caregiver: {
        name: string;
        phone: string;
        relationship: string;
      } | null;

      emergencyContact: {
        name: string;
        phone: string;
      };

      medications: {
        name: string;
        dosageAmount: string | number;
        dosageUnit: string;
        scheduledTime: string;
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

          emergencyName:
            data.emergencyContact?.name,

          emergencyPhone:
            data.emergencyContact?.phone,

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

      profile.emergencyName =
        data.emergencyContact?.name;

      profile.emergencyPhone =
        data.emergencyContact?.phone;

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

          countRemaining: Number(
            medicationData.countRemaining,
          ),

          createdAt: new Date(),
        },
      );

      this.em.persist(medication);
    }

    user.setupComplete = true;

    await this.em.flush();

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

      emergencyContact: {
        name:
          profile?.emergencyName ?? "",
        phone:
          profile?.emergencyPhone ?? "",
      },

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
}