import { TextField, UrlField } from "@refinedev/antd";
import { BaseRecord, useOne } from "@refinedev/core";
import { TextProps } from "antd/es/typography/Text";
import { useNavigate } from "react-router-dom";

export function UserNameField(props: {
    id: string,
    data?: BaseRecord[]
} & TextProps) {
    if (!props.id) {
        return <>N/A</>
    }
    if (props.data) {
        const item = props.data.find((item) => item.id === props.id)
        return <TextField {...props} value={item?.name || item?.email || props.id} />
    } else {
        const { data: userData, isLoading: userIsLoading } = useOne({
            resource: "users",
            id: props.id,
        });
        return <TextField {...props} value={userData?.data.name || userData?.data.email || props.id} />
    }
}

export function CustomerNameField(props: {
    id: string
    data?: BaseRecord[]
    style?: React.CSSProperties
}) {
    if (!props.id) {
        return <>N/A</>
    }
    const navigate = useNavigate();
    if (props.data) {
        const item = props.data.find((item) => item.id === props.id)
        return <a type="link" onClick={() => {
            navigate("/dashboard/customers/show/" + props.id)
        }} style={props.style}>
            {item?.first_name} {item?.last_name || ''}{item?.org ? ` - ${item.org}` : ''}
        </a>
    } else {

        const { data: customerData, isLoading: customerIsLoading } = useOne({
            resource: "customers",
            id: props.id,
        });
        return <a type="link" onClick={() => {
            navigate("/dashboard/customers/show/" + props.id)
        }} style={props.style}>
            {customerData?.data?.first_name} {customerData?.data?.last_name || ''}{customerData?.data?.org ? ` - ${customerData?.data?.org}` : ''}
        </a>
    }
}

export function CustomerSpendingField(props: {
    id: string
    data?: BaseRecord[]
}) {
    if (!props.id) {
        return <>N/A</>
    }
    const navigate = useNavigate();
    if (props.data) {
        const item = props.data.find((item) => item.id === props.id)
        return <>{item?.total_spent ? '$' + item.total_spent.toFixed(2) : '$0.00'}</>
    } else {

        const { data: customerData, isLoading: customerIsLoading } = useOne({
            resource: "customer_spending",
            id: props.id,
        });
        return <>{customerData?.data?.total_spent ? '$' + customerData.data.total_spent.toFixed(2) : '$0.00'}</>
    }
}

export function InvoiceNoField(props: {
    id: string
    data?: BaseRecord[]
    style?: React.CSSProperties
}) {
    if (!props.id) {
        return <>N/A</>
    }
    if (props.data) {
        const item = props.data?.find((item) => item.id === props.id)
        return <>
            {item?.invoice_no || 'N/A'}</>

    } else {

        const { data: invoiceData, isLoading: invoiceIsLoading } = useOne({
            resource: "invoices",
            id: props.id,
        });
        return <>
            {invoiceData?.data?.invoice_no || 'N/A'}
        </>
    }
}
export function InvoiceUrlField(props: {
    id: string
    data?: BaseRecord[]
    style?: React.CSSProperties
}) {
    if (!props.id) {
        return <>N/A</>
    }
    if (props.data) {
        const item = props.data?.find((item) => item.id === props.id)
        return <>
            {item?.url || 'N/A'}</>

    } else {

        const { data: invoiceData, isLoading: invoiceIsLoading } = useOne({
            resource: "invoices",
            id: props.id,
        });
        return <>
            {invoiceData?.data?.url ? <UrlField value={invoiceData?.data?.url} target="_blank" /> : 'N/A'}
        </>
    }
}