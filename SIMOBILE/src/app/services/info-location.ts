import { Injectable } from '@angular/core';

export interface DataToko {
  nama: string;
  latitude: number;
  longitude: number;
  alamat: string;
  jam: string;
}

@Injectable({
  providedIn: 'root'
})
export class InfoLocation {
  dataToko: DataToko[] = [
    {
      nama: 'Toko Sakatonik ABC 1',
      latitude: -7.237194,
      longitude: 112.740542,
      alamat: 'Jl. Kembang Jepun Surabaya, Jawa Timur',
      jam: '08.00 - 21.00 WIB'
    },
    {
      nama: 'Toko Sakatonik ABC 2',
      latitude: -7.320808,
      longitude: 112.763605,
      alamat: 'Jl. Tenggilis Mejoyo Surabaya, Jawa Timur',
      jam: '09.00 - 22.00 WIB'
    }
  ];

  getDataToko(): DataToko[] {
    return this.dataToko;
  }
}
