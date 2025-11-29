import { useForm, useSelect } from "@refinedev/antd"
import { Button, Form, Input, InputNumber, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants"
import { useInvalidate } from "@refinedev/core"

export function RetouchingDoneAction(props: {
    type?: ButtonType
    value: any
    btnText?: string
}) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const invalidate = useInvalidate();
    const handleCancel = () => {
        setIsModalOpen(false)
        form.resetFields()
    }
    const { formProps, saveButtonProps, onFinish, form, queryResult } = useForm({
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
            description: "Order Moved to Retouching | Awaiting Customer Approval",
            type: "success"
        },
    });


    formProps.onFinish = (values: any) => {
        const newValues = {
            ...values,
            status: "Awaiting Customer Approval",
            fulfilled_at: new Date().toISOString(),
        }
        if (!values.portfolio_url) {
            newValues.portfolio_url = queryResult?.data?.data.invoice_no || undefined
        }
        onFinish(newValues)
    }


    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>{props.btnText || "Retouching Done"}</Button>
        <Modal title="Update"
            okText="Update"
            destroyOnClose
            open={isModalOpen}
            okButtonProps={saveButtonProps}
            onCancel={handleCancel}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">

                <Form.Item
                    label="Portfolio Url"
                    name={["portfolio_url"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <Input placeholder={queryResult?.data?.data.invoice_no || ''} addonBefore={PORTFOLIO_URL_PREFIX} />
                </Form.Item>
                <Form.Item
                    label="Fulfilled Images"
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
                    <InputNumber min={0} addonAfter={"of " + (queryResult?.data?.data.n_images || 0)} />
                </Form.Item>
            </Form>
        </Modal>
    </>
}