// src/modules/navigation/navigation.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { 
  NavigationService, 
  DirectionsResponse, 
  VisualDirectionsResponse 
} from './navigation.service';

@Controller('navigation')
export class NavigationController {
  constructor(private navigationService: NavigationService) {}

  @Get('directions/:from/:to')
  async getDirections(
    @Param('from') fromCode: string,
    @Param('to') toCode: string,
  ): Promise<DirectionsResponse> {
    return this.navigationService.getDirections(fromCode, toCode);
  }

  @Get('visual-directions/:from/:to')
  async getVisualDirections(
    @Param('from') fromCode: string,
    @Param('to') toCode: string,
  ): Promise<VisualDirectionsResponse> {
    return this.navigationService.getVisualDirections(fromCode, toCode);
  }

  @Get('nearest/:code')
  async findNearest(@Param('code') code: string) {
    return this.navigationService.findNearest(code);
  }
}