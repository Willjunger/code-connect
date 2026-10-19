import { ApiProperty } from '@nestjs/swagger';

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT de acesso válido por 1 hora' })
  access_token!: string;
}
