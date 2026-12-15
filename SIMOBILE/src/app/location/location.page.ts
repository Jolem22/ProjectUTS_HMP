import { Component, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import { DataToko, InfoLocation } from '../services/info-location';

@Component({
  selector: 'app-location',
  templateUrl: './location.page.html',
  styleUrls: ['./location.page.scss'],
  standalone: false,
})
export class LocationPage implements OnDestroy {
  map?: L.Map;
  isAlertOpen = false;
  judulToko = '';
  informasiToko = '';

  constructor(private infoLocation: InfoLocation) {}

  ionViewDidEnter() {
    if (this.map) {
      this.map.invalidateSize();
      return;
    }
    this.initializeMap();
  }

  initializeMap() {
    const dataToko = this.infoLocation.getDataToko();
    if (dataToko.length === 0) return;

    this.map = L.map('map').setView([dataToko[0].latitude, dataToko[0].longitude], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    for (const toko of dataToko) {
      L.marker([toko.latitude, toko.longitude])
        .addTo(this.map)
        .on('click', () => this.tampilkanInfoToko(toko));
    }
  }

  tampilkanInfoToko(toko: DataToko) {
    this.judulToko = toko.nama;
    this.informasiToko =
      `Alamat: ${toko.alamat}. ` +
      `Jam Operasional: ${toko.jam}`;

    this.isAlertOpen = true;
  }

  ngOnDestroy() {
    this.map?.remove();
  }
}
