import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { DynamicObjectType } from "@core/utils/types";

@Injectable({
  providedIn: 'root'
})
export class ApiService {
    private readonly http = inject(HttpClient);

    performUserAuthentication(data: DynamicObjectType) {
        return this.http.post('https://viscountmfb.app/public/api/app/internet-banking/v1/authentication', data);
    }
}