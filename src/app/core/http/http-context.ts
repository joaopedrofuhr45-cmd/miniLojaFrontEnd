import { HttpContextToken } from '@angular/common/http';

/** Marca um pedido em que o 401 não deve levar o usuário para a tela de login. */
export const SKIP_LOGIN_REDIRECT = new HttpContextToken<boolean>(() => false);
