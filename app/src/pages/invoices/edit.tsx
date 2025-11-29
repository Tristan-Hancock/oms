import React from "react";
import { IResourceComponentsProps, useGetIdentity } from "@refinedev/core";
import { Edit, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, InputNumber } from "antd";
import dayjs from "dayjs";

import { UserData } from "../../utility/userData";

export const InvoicesEdit: React.FC<IResourceComponentsProps> = () => {
    const { formProps, saveButtonProps, queryResult } = useForm({
    });

    const invoice_data = queryResult?.data?.data;

    const { selectProps: customerSelectProps } = useSelect({
        resource: "searchable_customers",
        // @ts-ignore
        searchField: `customer_name`,
        defaultValue: invoice_data?.customer_id,
        optionLabel: (item: any) => `${item.first_name} ${item.last_name} - ${item.org}`,
        optionValue: (item: any) => item.id,
    });

    const user = useGetIdentity().data as UserData;
    const userRole = user.app_metadata.userrole || 'customer';
    const canEdit = userRole === 'admin';

    if (!canEdit) {
        return <div>You do not have permission to edit orders</div>;
    }

    return (
        <Edit saveButtonProps={saveButtonProps}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">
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
        </Edit>
    );
};
