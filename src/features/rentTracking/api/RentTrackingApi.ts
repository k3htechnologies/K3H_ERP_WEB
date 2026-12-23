export const RentTrackingApi = {

    PULL: '/Rent/RentTracking',
    ADD_UPDATE: '/Rent/AddUpdateRentTracking',
    DELETE: "/Rent/DeleteRentTracking",

} as const

export type RentTrackingApiKeys = keyof typeof RentTrackingApi