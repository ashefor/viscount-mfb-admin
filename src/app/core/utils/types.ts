import { HttpHeaders } from "@angular/common/http";

export type DynamicObjectType = {
  [key: string]: string | number | any;
};

export type HttpRequestOptionsType = Omit<DynamicObjectType, "headers"> & {
  headers: HttpHeaders;
};