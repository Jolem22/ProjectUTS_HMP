import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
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

  constructor(private infoLocation: InfoLocation, private cdr: ChangeDetectorRef) { }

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

    const icon = L.icon({
      iconUrl: new URL('assets/leaflet/marker-icon.png', document.baseURI).href,
      iconRetinaUrl: new URL('assets/leaflet/marker-icon-2x.png', document.baseURI).href,
      shadowUrl: new URL('assets/leaflet/marker-shadow.png', document.baseURI).href,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      shadowSize: [41, 41],
    });

    for (const toko of dataToko) {
      L.marker([toko.latitude, toko.longitude], { icon })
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
    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    this.map?.remove();
  }
}
