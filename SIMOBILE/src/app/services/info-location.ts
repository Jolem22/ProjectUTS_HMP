import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class InfoLocation {
    dataToko = [
    {
      nama: 'Toko Sakonik ABC 1',
      latitude: -7.237194,
      longitude: 112.740542,
      alamat: 'Surabaya, Jawa Timur',
      jam: '08.00 - 21.00 WIB'
    },
    {
      nama: 'Toko Sakatonik ABC 2',
      latitude: -7.320808,
      longitude: 112.763605,
      alamat: 'Surabaya, Jawa Timur',
      jam: '09.00 - 22.00 WIB'
    }
  ];

  getDataToko() {
    return this.dataToko;
  }
}
