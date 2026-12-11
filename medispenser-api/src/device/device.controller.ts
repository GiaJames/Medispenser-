
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
} from '@nestjs/common';

import { DeviceService } from './device.service';

@Controller('device')
export class DeviceController {
  constructor(
    private readonly deviceService: DeviceService,
  ) {}

  @Post(':serial/commands')
  queueCommand(
    @Param('serial') serial: string,
    @Body() command: any,
  ) {
    return this.deviceService.queueCommand(
      serial,
      command,
    );
  }

  @Get(':serial/commands')
  getCommand(@Param('serial') serial: string) {
    return this.deviceService.getNextCommand(serial);
  }

  @Post(':serial/events')
  receiveEvent(
    @Param('serial') serial: string,
    @Body() event: any,
  ) {
    return this.deviceService.receiveEvent(
      serial,
      event,
    );
  }

  @Get(':serial/status')
  getStatus(@Param('serial') serial: string) {
    return this.deviceService.getStatus(serial);
  }
}