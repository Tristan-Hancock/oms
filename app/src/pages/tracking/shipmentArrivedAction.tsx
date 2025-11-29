import { useForm, useSelect } from "@refinedev/antd"
import { Button, DatePicker, Form, InputNumber, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"
import dayjs from "dayjs";
import { useInvalidate } from "@refinedev/core";

export function ShipmentArrivedAction(props: {
    type?: ButtonType
    value: any
}) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const invalidate = useInvalidate();
    const handleCancel = () => {
        setIsModalOpen(false)
        form.resetFields()
    }
    const { formProps, saveButtonProps, onFinish, form, queryResult, formLoading } = useForm({
        action: "edit",
        redirect: false,
        queryOptions: {
            enabled: isModalOpen
        },
        onMutationSuccess: () => {
            form.resetFields();
            invalidate({ invalidates: ["list"], resource: "searchable_orders" })
            setIsModalOpen(false)
        },
        resource: "orders",
        id: props.value.id,
        successNotification: {
            message: "Order Updated",
            description: "Order Moved to Inbound Orders | Awaiting Precheck",
            type: "success"
        }
    });
    const ordersData = queryResult?.data?.data;


    formProps.onFinish = (values) => {
        const newValues = {
            ...values,
            status: "Awaiting Precheck"
        }
        onFinish(newValues)
    }

    const { selectProps: userSelectProps, } = useSelect({
        resource: "users",
        defaultValue: props.value?.user_id,
        optionLabel: (item: any) => `${item.name || item.email}`,
        optionValue: (item: any) => `${item.name || item.email}`,
        queryOptions: {
            enabled: isModalOpen
        },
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
        queryOptions: {
            enabled: isModalOpen
        }
    });


    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>Shipment Arrived</Button>
        <Modal title="Update"
            okText="Update"
            open={isModalOpen}
            okButtonProps={saveButtonProps}
            onCancel={handleCancel}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">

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
                    label="Due"
                    name={["due"]}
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
            </Form>
        </Modal>
    </>
}