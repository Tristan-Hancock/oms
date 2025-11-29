import React from "react";
import { IResourceComponentsProps, file2Base64 } from "@refinedev/core";
import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, InputNumber } from "antd";
import dayjs from "dayjs";
import { statusSelectOpts } from "../../components/statusSelect";
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants";
import { RETURN_SHIPMENT_SELECT_OPTS } from "../../components/shipmentReturnSelect";


export const OrdersCreate: React.FC<IResourceComponentsProps> = () => {
    const { formProps, saveButtonProps, queryResult } = useForm();

    const { selectProps: customerSelectProps } = useSelect({
        resource: "searchable_customers",
        // @ts-ignore
        searchField: `customer_name`,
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
        optionLabel: "label",
        optionValue: "label",
    });

    return (
        <Create saveButtonProps={saveButtonProps}>
            <Form {...formProps} layout="vertical">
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
                    <Select mode="tags" allowClear {...userSelectProps} />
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
                    initialValue={"Awaiting Shipment"}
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
            </Form>
        </Create>
    );
};
