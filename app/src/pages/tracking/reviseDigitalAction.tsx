import { useForm, useSelect } from "@refinedev/antd"
import { Button, DatePicker, Form, InputNumber, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"
import dayjs from "dayjs";
import { useInvalidate } from "@refinedev/core";

export function ReviseDigitalAction(props: {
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
        successNotification: {
            message: "Order Updated",
            description: "Order Moved to Retouching | In Revision",
            type: "success"
        },
        resource: "orders",
        id: props.value.id,
    });
    const ordersData = queryResult?.data?.data;


    formProps.onFinish = (values) => {
        const newValues = {
            ...values,
            status: "In Revision"
        }
        onFinish(newValues)
    }



    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>Digital Revisions</Button>
        <Modal title="Update"
            okText="Update"
            open={isModalOpen}
            okButtonProps={saveButtonProps}
            onCancel={handleCancel}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">


                <Form.Item
                    label="Revision Start"
                    name={["revision_start"]}
                    initialValue={dayjs()}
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

            </Form>
        </Modal>
    </>
}