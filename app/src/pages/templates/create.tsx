import React from "react";
import { IResourceComponentsProps } from "@refinedev/core";
import { Create, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, Divider, Descriptions } from "antd";
import dayjs from "dayjs";
import TiptapEditor from "../../components/tiptap/tiptapEditor";

export const TemplatesCreate: React.FC<IResourceComponentsProps> = () => {
    const { formProps, saveButtonProps, queryResult } = useForm();

    return (
        <Create saveButtonProps={saveButtonProps}>
            <Form {...formProps} layout="vertical">
                <Form.Item
                    label="Name"
                    name={["name"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Subject"
                    name={["subject"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Content"
                    name={["content"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <TiptapEditor />
                </Form.Item>
            </Form>
            <VariablesHelp />

        </Create>
    );
};


export function VariablesHelp() {
    const variables = [
        {
            label: "order_id",
            key: "order_id",
            children: "Order ID (internal id)"
        },
        {
            label: 'invoice_no',
            key: 'invoice_no',
            children: 'Invoice Number'
        },
        {
            label: "created_at",
            key: "created_at",
            children: "Order Creation Time"
        },
        {
            label: "placed",
            key: "placed",
            children: "Order Placed Time"
        },
        {
            label: "checked_in",
            key: "checked_in",
            children: "Order Checked In Time"
        },
        {
            label: "due",
            key: "due",
            children: "Order Due Time"
        },
        {
            label: "status",
            key: "status",
            children: "Order Status"
        },
        {
            label: "portfolio_url",
            key: "portfolio_url",
            children: "Order Portfolio URL"
        },
        {
            label: "return_shipment",
            key: "return_shipment",
            children: "Return Shipment State"
        },
        {
            label: "revision_start",
            key: "revision_start",
            children: "Revision Start Time"
        },
        {
            label: "revision_due",
            key: "revision_due",
            children: "Revision Due Time"
        },
        {
            label: "n_images",
            key: "n_images",
            children: "Number of Images being sent for retouching"
        },
        {
            label: "c_first_name",
            key: "c_first_name",
            children: "Customer First Name"
        },
        {
            label: "c_last_name",
            key: "c_last_name",
            children: "Customer Last Name"
        },
        {
            label: "c_email",
            key: "c_email",
            children: "Customer Email"
        },
        {
            label: "c_org",
            key: "c_org",
            children: "Customer Organization"
        },
        {
            label: "retoucher_email",
            key: "retoucher_email",
            children: "Retoucher Email ( Available only for Retouching status change )"
        },
        {
            label: "retoucher_name",
            key: "retoucher_name",
            children: "Retoucher Name ( Available only for Retouching status change )"
        }, {
            label: "retouching_notes",
            key: "retouching_notes",
            children: "Retouching Notes ( Available only for Retouching status change )"
        }, {
            label: "surface_type",
            key: "surface_type",
            children: "Surface Type ( Available only for Retouching status change )"
        },
        {
            label: "file_type",
            key: "file_type",
            children: "File Type ( Available only for Retouching status change )"
        },
    ].sort((a, b) => a.children.localeCompare(b.children));
    return <Descriptions title="Variables" items={variables} />
}