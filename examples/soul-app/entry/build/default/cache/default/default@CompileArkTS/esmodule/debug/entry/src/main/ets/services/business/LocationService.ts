import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { GeoLocation, NearbyUser } from '../../data/Models';
import { MOCK_LOCATION, MOCK_NEARBY_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class LocationService extends Service {
    override tag = 'LocationService';
    constructor() { super([]); }
    private locationObs = new Observable<GeoLocation>(MOCK_LOCATION);
    private nearbyObs = new Observable<NearbyUser[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.locationObs.setValue(MOCK_LOCATION);
        this.nearbyObs.setValue(MOCK_NEARBY_USERS);
        return true;
    }
    async getCurrentLocation(): Promise<GeoLocation> {
        await MockApi.delay(300);
        const loc = this.locationObs.getValue();
        const payload0 = new Map<string, Object>();
        payload0.set('location', loc as Object);
        eventBus.emit('location:updated', payload0 as Object);
        return loc;
    }
    async getNearbyUsers(radius?: number): Promise<NearbyUser[]> {
        await MockApi.delay(400);
        return this.nearbyObs.getValue();
    }
    async updateLocation(lat: number, lng: number): Promise<void> {
        const loc: GeoLocation = {
            latitude: lat, longitude: lng,
            city: MOCK_LOCATION.city, district: MOCK_LOCATION.district,
        };
        this.locationObs.setValue(loc);
        const payload1 = new Map<string, Object>();
        payload1.set('location', loc as Object);
        eventBus.emit('location:updated', payload1 as Object);
    }
    getLocationObservable(): Observable<GeoLocation> {
        return this.locationObs;
    }
    getNearbyObservable(): Observable<NearbyUser[]> {
        return this.nearbyObs;
    }
}
