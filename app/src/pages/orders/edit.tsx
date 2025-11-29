import React from "react";
import { IResourceComponentsProps, useGetIdentity } from "@refinedev/core";
import { Edit, ListButton, RefreshButton, UseFormReturnType, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, InputNumber, ButtonProps } from "antd";
import dayjs from "dayjs";
import { statusSelectOpts } from "../../components/statusSelect";
import { FILE_TYPE_OPTIONS, PORTFOLIO_URL_PREFIX, SURFACE_TYPE_OPTIONS } from "../../utility/constants";
import { RETURN_SHIPMENT_SELECT_OPTS } from "../../components/shipmentReturnSelect";
import { UserData } from "../../utility/userData";
import { FormProps } from "antd/lib";

import { QueryObserverResult } from "@tanstack/react-query";


export function OrdersEdit() {
    const { formProps, saveButtonProps, queryResult } = useForm({
    });
    return <OrdersEditForm
        formProps={formProps}
        saveButtonProps={saveButtonProps}
        queryResult={queryResult}
    />;
}
export default function OrdersEditForm(
    props: {
        formProps: FormProps,
        saveButtonProps: ButtonProps,
        queryResult: any,
        hideHeaderButtons?: boolean,
    },
) {
    const { formProps, saveButtonProps, queryResult } = props;
    const user = useGetIdentity().data as UserData;
    const userRole = user.app_metadata.userrole || 'customer';
    const canEdit = userRole === 'admin' || userRole === 'photographer';

    if (!canEdit) {
        return <div>You do not have permission to edit orders</div>;
    }


    const ordersData = queryResult?.data?.data;

    const { selectProps: customerSelectProps } = useSelect({
        resource: "searchable_customers",
        // @ts-ignore
        searchField: `customer_name`,
        defaultValue: ordersData?.customer_id,
        optionLabel: (item: any) => `${item.first_name} ${item.last_name} - ${item.org}`,
        optionValue: (item: any) => item.id,
    });

    // invoice props
    const { selectProps: invoiceSelectProps } = useSelect({
        resource: "invoices",
        optionLabel: "invoice_no",
        optionValue: "id",
    });


    const { selectProps: userSelectProps } = useSelect({
        resource: "users",
        optionLabel: (item: any) => `${item.name || item.email}`,
        optionValue: (item: any) => `${item.name || item.email}`,
        filters: [
            {
                "field": "userrole",
                "operator": "ne",
                "value": "customer"
            }
        ]
    });

    const { selectProps: tagsSelectProps } = useSelect({
        resource: "tags",
        optionLabel: (item) => item.label,
        optionValue: (item) => item.label,
    });


    const headerButtons = []
    if (!props.hideHeaderButtons) {
        headerButtons.push(
            <ListButton />,
            <RefreshButton />
        );
    }

    return (
        <Edit headerButtons={
            headerButtons
        } saveButtonProps={saveButtonProps}
            title="Edit Order"
        >
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">
                <Form.Item
                    label="Customer"
                    name={"customer_id"}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Select {...customerSelectProps} />
                </Form.Item>
                <Form.Item
                    label="Invoice"
                    name={"invoice_id"}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select showSearch {...invoiceSelectProps} />
                </Form.Item>

                <Form.Item
                    label="Assignees"
                    name={"assignees"}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select allowClear mode="tags" {...userSelectProps} />
                </Form.Item>
                <Form.Item
                    label="Placed"
                    name={["placed"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>
                <Form.Item
                    label="Checked In"
                    name={["checked_in"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>
                <Form.Item
                    label="Status"
                    name={["status"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Select options={statusSelectOpts} />
                </Form.Item>
                <Form.Item
                    label="Due"
                    name={["due"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>

                <Form.Item
                    label="Portfolio Url"
                    name={["portfolio_url"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input addonBefore={PORTFOLIO_URL_PREFIX} />
                </Form.Item>
                <Form.Item
                    label="Tags"
                    name={["tags"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select
                        mode="multiple"
                        allowClear
                        placeholder="Select Tags"
                        {...tagsSelectProps}
                    />
                </Form.Item>
                <Form.Item
                    label="Return Shipment"
                    name={["return_shipment"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select
                        allowClear
                        placeholder="Select Return Shipment Option"
                        options={RETURN_SHIPMENT_SELECT_OPTS}
                    />
                </Form.Item>
                <Form.Item
                    label="Total Shots"
                    name={["n_images"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <InputNumber min={0} />
                </Form.Item>
                <Form.Item
                    label="Fulfilled Shots"
                    name={["n_images_fulfilled"]}
                    rules={[
                        {
                            required: false,
                        },
                        {
                            validator: async (_, value) => {
                                if (value > formProps.form?.getFieldValue("n_images")) {
                                    return Promise.reject(
                                        new Error("Fulfilled images cannot be more than total images")
                                    );
                                }
                                return Promise.resolve();
                            },
                        }
                    ]}
                    dependencies={["n_images"]}
                >
                    <InputNumber min={0} addonAfter={"of " + (formProps.form?.getFieldValue("n_images") || 0)} />
                </Form.Item>
                <Form.Item
                    label="Fulfilled At"
                    name={["fulfilled_at"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>
                <Form.Item
                    label="Revision Start"
                    name={["revision_start"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>
                <Form.Item
                    label="Revision Due"
                    name={["revision_due"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                    getValueProps={(value) => ({
                        value: value ? dayjs(value) : undefined,
                    })}
                >
                    <DatePicker />
                </Form.Item>


                <Form.Item
                    label="Surface Type"
                    name={["surface_type"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select
                        placeholder="Select Surface Types"
                        options={SURFACE_TYPE_OPTIONS}
                    />
                </Form.Item>
                <Form.Item
                    label="File Type"
                    name={["file_type"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Select
                        placeholder="Select Tags"
                        options={FILE_TYPE_OPTIONS}
                    />
                </Form.Item>
            </Form>
        </Edit>
    );
};
