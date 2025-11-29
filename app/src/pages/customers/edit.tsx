import React from "react";
import { IResourceComponentsProps } from "@refinedev/core";
import { Edit, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, Checkbox, Row, Col } from "antd";
import dayjs from "dayjs";

export const CustomersEdit: React.FC<IResourceComponentsProps> = () => {
    const { formProps, saveButtonProps, queryResult } = useForm();

    const customersData = queryResult?.data?.data;

    return (
        <Edit canDelete={true} saveButtonProps={saveButtonProps}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">
                <Row gutter={12}>
                    <Col span={12}>
                        <Form.Item
                            label="First Name"
                            name={["first_name"]}
                            rules={[
                                {
                                    required: true,
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>

                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Last Name"
                            name={["last_name"]}
                            rules={[
                                {
                                    required: false,
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>
                <Form.Item
                    label="Email"
                    name={["email"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Organization"
                    name={["org"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input />
                </Form.Item>
                <Row gutter={12}>
                    <Col span={8}>
                        <Form.Item
                            valuePropName="checked"
                            name={["large_customer"]}
                            rules={[
                                {
                                    required: false,
                                },
                            ]}
                        >
                            <Checkbox>Large Customer</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col span={8}>

                        <Form.Item
                            valuePropName="checked"
                            name={["mm_contract"]}
                            rules={[
                                {
                                    required: false,
                                },
                            ]}
                        >
                            <Checkbox>MM Contract</Checkbox>
                        </Form.Item>
                    </Col>

                    <Col span={8}>

                        <Form.Item
                            valuePropName="checked"
                            name={["nda"]}
                            rules={[
                                {
                                    required: false,
                                },
                            ]}
                        >
                            <Checkbox>NDA</Checkbox>
                        </Form.Item>
                    </Col>
                </Row>
                <Form.Item
                    label="Since"
                    name={["since"]}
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
            </Form>
        </Edit>
    );
};
