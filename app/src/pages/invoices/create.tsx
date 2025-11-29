import React from "react";
import { BaseRecord, HttpError, IResourceComponentsProps, file2Base64 } from "@refinedev/core";
import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, InputNumber } from "antd";
import dayjs from "dayjs";


export const InvoicesCreate: React.FC<IResourceComponentsProps> = () => {
    const { formProps, saveButtonProps } = useForm();

    const { selectProps: customerSelectProps } = useSelect({
        resource: "searchable_customers",
        // @ts-ignore
        searchField: `customer_name`,
        optionLabel: (item: any) => `${item.first_name} ${item.last_name} - ${item.org}`,
        optionValue: (item: any) => item.id,
    });

    return (
        <Create saveButtonProps={saveButtonProps}>
            <Form {...formProps} layout="vertical">
                <Form.Item
                    label="Invoice No."
                    name={["invoice_no"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Amount"
                    name={["amount"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>


                <Form.Item
                    label="Date Paid"
                    name={["date_paid"]}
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
                    label="Invoice URL"
                    name={["url"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Project"
                    name={["project"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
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
            </Form>
        </Create>
    );
};
