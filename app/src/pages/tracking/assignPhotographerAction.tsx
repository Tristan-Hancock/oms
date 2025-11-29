import { useForm, useSelect } from "@refinedev/antd"
import { useInvalidate } from "@refinedev/core"
import { Button, Form, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"

export function AssignPhotographerAction(props: {
    type?: ButtonType
    value: any
}) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const invalidate = useInvalidate();
    const handleCancel = () => {
        setIsModalOpen(false)
        form.resetFields()
    }
    const { formProps, saveButtonProps, onFinish, form } = useForm({
        action: "edit",
        redirect: false,
        onMutationSuccess: () => {
            form.resetFields();
            invalidate({ invalidates: ["list"], resource: "searchable_orders" })
            setIsModalOpen(false)
        },
        resource: "orders",
        id: props.value.id,
        successNotification: {
            message: "Order Updated",
            description: "Order Moved to Photo > In Photography",
            type: "success"
        }
    });

    formProps.onFinish = (values) => {
        const newValues = {
            ...values,
            status: "In Photography"
        }
        onFinish(newValues)
    }

    const { selectProps: userSelectProps, } = useSelect({
        resource: "users",
        defaultValue: props.value?.user_id,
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

    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>Start Photography</Button>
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
                            required: true,
                        },
                    ]}
                >
                    <Select mode="tags" allowClear {...userSelectProps} />
                </Form.Item>
            </Form>
        </Modal>
    </>
}