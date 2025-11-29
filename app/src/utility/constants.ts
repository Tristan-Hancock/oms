export const PORTFOLIO_URL_PREFIX = "https://avenue3.picflow.com/";
export const UPLOADS_BUCKET = 'uploads'
export const uploadFilePath = (orderId: string, fileUUID: string) => `shot_directions/${orderId}/${fileUUID}`

export const SURFACE_TYPE_OPTIONS = [
    {
        label: "Glossy - Faded Reflection",
        value: "Glossy - Faded Reflection"
    },
    {
        label: "Flat - Slight Shadow",
        value: "Flat - Slight Shadow"
    },
    {
        label: "No Shadow",
        value: "No Shadow"
    },
    {
        label: "Flat - Leave a hard shadow",
        value: "Flat - Leave a hard shadow"
    }
]
export const FILE_TYPE_OPTIONS = [
    {
        label: "TIFF - Clipping Paths",
        value: "TIFF - Clipping Paths"
    },
    {
        label: "PNG",
        value: "PNG"
    },
    {
        label: "JPG",
        value: "JPG"
    },
    {
        label: "PNG & TIFF - Clipping Paths",
        value: "PNG & TIFF - Clipping Paths"
    }
]


export const TEMPLATE_MAP: { [value: string]: string } = {
    "email_shipment_arrived": "Email After Shipment Arrived",
    'email_retouch': "Email to Retouchers",
    'email_revisions_update': "Email on Revise Digital",
    'email_revisions_due': "Email on Revision Due Set",
    "email_order_ready": "Email on Retouching Done",
    'email_return_shipment_reminder': "Email on Send Notice",
    "email_status_change": "Email on Order Close",
}

export const TEMPLATES = Object.keys(TEMPLATE_MAP)