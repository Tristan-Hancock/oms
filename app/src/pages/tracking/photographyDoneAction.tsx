import { useForm, useSelect } from "@refinedev/antd"
import { Button, DatePicker, Form, InputNumber, Modal, Select } from "antd"
import { ButtonType } from "antd/es/button"
import { useState } from "react"
import dayjs from "dayjs";
import TiptapEditor from "../../components/tiptap/tiptapEditor";
import { FILE_TYPE_OPTIONS, SURFACE_TYPE_OPTIONS } from "../../utility/constants";
import { useInvalidate } from "@refinedev/core";

export function PhotographyDoneAction(props: {
    type?: ButtonType
    value: any
}) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const invalidate = useInvalidate();
    const handleCancel = () => {
        setIsModalOpen(false)
        form.resetFields()
    }
    const { selectProps: retoucherSelectProps, } = useSelect({
        resource: "retouchers",
        optionLabel: (item: any) => `${item.name || item.email}`,
        optionValue: (item: any) => `${item.email}`,
    });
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
            description: "Order Moved to Retouching | In Retouching",
            type: "success"
        }
    });


    formProps.onFinish = (values) => {
        const newValues = {
            ...values,
            status: "In Retouching"
        }
        onFinish(newValues)
    }


    return <>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>Photography Done</Button>
        <Modal title="Send for Retouching"
            okText="Update"
            open={isModalOpen}
            okButtonProps={saveButtonProps}
            onCancel={handleCancel}>
            <Form {...formProps} style={{ maxWidth: 600 }} layout="vertical">
                <Form.Item
                    label="Total Shots"
                    name={["n_images"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <InputNumber min={0} />
                </Form.Item>
                <Form.Item
                    label="Retouchers"
                    name={"retouchers"}
                    rules={[
                        {
                            required: true,
                        },

                    ]}
                >
                    <Select mode="multiple" allowClear {...retoucherSelectProps} />
                </Form.Item>
                <Form.Item
                    label="Surface Type"
                    name={["surface_type"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Select
                        placeholder="Select Tags"
                        options={SURFACE_TYPE_OPTIONS}
                    />
                </Form.Item>
                <Form.Item
                    label="File Type"
                    name={["file_type"]}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Select
                        placeholder="Select Tags"
                        options={FILE_TYPE_OPTIONS}
                    />
                </Form.Item>
                <Form.Item
                    label="Notes"
                    name={["retouching_notes"]}
                    rules={[
                        {
                            required: false,
                        },
                    ]}
                >
                    <TiptapEditor compact />
                </Form.Item>
            </Form>
        </Modal>
    </>
}