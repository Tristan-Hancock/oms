/**
 * Statuses:
 * - Inbound Orders
 *   - Awaiting Shipment
 *   - Awaiting Precheck
 * - Photo
 *   - Awaiting Photography
 *   - In Photography
 * - Retouching
 *   - In Retouching
 *   - In Revision
 * - Shipping
 *   - Awaiting Shipping
 *   - Closed
 */

export const statusSelectOpts = [
    {
        label: 'Inbound Orders',
        options: [
            { label: 'Awaiting Shipment', value: 'Awaiting Shipment' },
            { label: 'Awaiting Precheck', value: 'Awaiting Precheck' }
        ]
    },
    {
        label: 'Photo',
        options: [
            { label: 'Awaiting Photography', value: 'Awaiting Photography' },
            { label: 'In Photography', value: 'In Photography' }
        ]
    },
    {
        label: 'Retouching',
        options: [
            { label: 'In Retouching', value: 'In Retouching' },
            { label: 'In Revision', value: 'In Revision' }
        ]
    },
    {
        label: 'Shipping',
        options: [
            { label: 'Awaiting Customer Approval', value: 'Awaiting Customer Approval' },
            { label: 'Closed', value: 'Closed' }
        ]
    },
    {
        label: 'Cancelled',
        options: [
            { label: 'Cancelled', value: 'Cancelled' }
        ]
    }
]