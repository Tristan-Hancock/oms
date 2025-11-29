import { Tag } from "antd";
import React from "react";

const statusColorMap: { [key: string]: string } = {
    "Awaiting Shipment": "purple",
    "Awaiting Precheck": "purple",
    "Awaiting Retouching": "blue",
    "In Retouching": "blue",
    "In Revision": "blue",
    "Awaiting Photography": "blue",
    "In Photography": "blue",
    "Awaiting Customer Approval": "green",
    "Closed": "green",
    "Cancelled": "red",
}

export default function StatusText(props: {
    status: string
}) {
    const color = statusColorMap[props.status] ?? "red";
    return <Tag color={color}>{props.status}</Tag>

}