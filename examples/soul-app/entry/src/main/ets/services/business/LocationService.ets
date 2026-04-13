// ========== LocationService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { GeoLocation, NearbyUser } from '../../data/Models'
import { MOCK_LOCATION, MOCK_NEARBY_USERS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class LocationService extends Service {
  override tag = 'LocationService'
  private locationObs = new Observable<GeoLocation>(MOCK_LOCATION)
  private nearbyObs = new Observable<NearbyUser[]>([])

  override init(): void {}

  async load(): Promise<boolean> {
    this.locationObs.setValue(MOCK_LOCATION)
    this.nearbyObs.setValue(MOCK_NEARBY_USERS)
    return true
  }

  async getCurrentLocation(): Promise<GeoLocation> {
    await MockApi.delay(300)
    const loc = this.locationObs.getValue()
    eventBus.emit('location:updated', { location: loc })
    return loc
  }

  async getNearbyUsers(radius?: number): Promise<NearbyUser[]> {
    await MockApi.delay(400)
    return this.nearbyObs.getValue()
  }

  async updateLocation(lat: number, lng: number): Promise<void> {
    const loc: GeoLocation = { ...MOCK_LOCATION, latitude: lat, longitude: lng }
    this.locationObs.setValue(loc)
    eventBus.emit('location:updated', { location: loc })
  }

  getLocationObservable(): Observable<GeoLocation> {
    return this.locationObs
  }

  getNearbyObservable(): Observable<NearbyUser[]> {
    return this.nearbyObs
  }
}
