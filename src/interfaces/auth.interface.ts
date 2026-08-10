
export interface IRegisterInput {
  email: string;
  password: string;
}

export interface ILoginInput extends IRegisterInput {}

export interface IAuthResponse {
  token: string;
}

export interface IDiffRegisterInput extends IRegisterInput{
  id: number;
}