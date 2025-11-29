import { useForm, useSelect } from "@refinedev/antd"
import { Button, DatePicker, Form, InputNumber, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"
import { RETURN_SHIPMENT_SELECT_OPTS } from "../../components/shipmentReturnSelect";
import { useInvalidate } from "@refinedev/core";

export function CloseOrderAction(props: {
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
            invalidate({ invalidates: ["list"], resource: "searchable_orders" });
            setIsModalOpen(false)
        },
        resource: "orders",
        id: props.value.id,
        successNotification: {
            message: "Order Updated",
            description: "Order moved to Closed",
            type: "success"
        }
    });


    formProps.onFinish = (values) => {
        const newValues = {
            ...values,
            status: "Closed"
        }
        onFinish(newValues)
    }


    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>Close Order</Button>
        <Modal title="Update"
            okText="Update"
            open={isModalOpen}
            okButtonProps={saveButtonProps}
            onCancel={handleCancel}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">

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
        </Modal>
    </>
}