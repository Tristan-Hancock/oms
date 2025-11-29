import React from "react";
import { IResourceComponentsProps, BaseRecord, useInvalidate, useGetIdentity } from "@refinedev/core";
import {
    useTable,
    List,
    EditButton,
    ShowButton,
    DateField,
    TagField,
    EmailField,
    useNotificationProvider,
    RefreshButton,
} from "@refinedev/antd";

import { Table, Space, Button, Badge, Tag, Modal, Form, Select, Flex } from "antd";
import { supabaseClient } from "../../utility";
import { UserData } from "../../utility/userData";

export const UsersList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps } = useTable({
        syncWithLocation: true,
        sorters: {
            permanent: [
                {
                    field: "email",
                    order: "asc"
                }
            ]

        }
    });
    const user = useGetIdentity().data as UserData;


    return (
        <List headerButtons={<RefreshButton resource="users" />}>
            <Table {...tableProps} rowKey="id">
                <Table.Column dataIndex="name" title="Name" />
                <Table.Column
                    dataIndex={["email"]}
                    title="Email"
                    render={(value: any, record: BaseRecord) => {
                        const isCurrent = record['id'] == user.id ? true : false;
                        return <Space>
                            {value}
                            {isCurrent && <Tag color="blue">current</Tag>}
                        </Space>
                    }
                    }
                />
                <Table.Column dataIndex="userrole" title="Userrole"
                    render={(value: any) => {
                        return <Tag
                            color={value == 'admin' ? 'purple' : value == 'photographer' ? 'volcano' : 'green'}>
                            {value == 'admin' ? 'Admin' : value == 'photographer' ? 'Photographer' : 'Customer'}
                        </Tag>
                    }}
                />
                <Table.Column dataIndex="id" title="Id" />
                <Table.Column
                    dataIndex={["created_at"]}
                    title="Created At"
                    render={(value: any) => <DateField format="ll" value={value} />}
                />
                <Table.Column
                    title="Actions"
                    dataIndex="actions"
                    render={(_, record: BaseRecord) => {

                        const isAdmin = record['userrole'] == 'admin' ? true : false
                        const isCurrentUser = record['id'] == user.id ? true : false
                        const canChangeRole = user.app_metadata.claims_admin && !isCurrentUser;
                        const amIAdmin = user.app_metadata.userrole == 'admin' ? true : false
                        return <Space>
                            {amIAdmin && <EditButton recordItemId={record['id']} resource="users" />}
                            {canChangeRole && <ChangeRoleButton user={record} />}
                        </Space>
                    }
                    }
                />
            </Table>
        </List>
    );
};

function ChangeRoleButton(props: {
    user: BaseRecord
}) {
    const [isModalOpen, setIsModalOpen] = React.useState(false)
    const [loading, setLoading] = React.useState(false)

    const notification = useNotificationProvider();
    const invalidate = useInvalidate()
    const handleUpdateUserRole = async (userId: string, email: string, role: string) => {
        setLoading(true)
        const claims = [
            supabaseClient.rpc("set_claim", { uid: userId, claim: "userrole", value: role }),
        ]
        if (role == "admin") {
            claims.push(supabaseClient.rpc("set_claim", { uid: userId, claim: "claims_admin", value: true }))
        } else {
            claims.push(supabaseClient.rpc("set_claim", { uid: userId, claim: "claims_admin", value: false }))
        }
        let resp = await Promise.all(claims)
        if (resp[0].status == 200 && resp[1].status == 200) {
            invalidate({ invalidates: ["list"], resource: "users" });
            notification.open({
                message: "Success",
                description: `${email} is now admin`,
                type: "success",
            });
        } else {
            notification.open({
                message: "Error",
                description: resp[0].error?.message || resp[1].error?.message,
                type: "error",
            });
        }
        setLoading(false)
    }
    const handleFinish = async (values: any) => {
        if (props.user['id']) {
            await handleUpdateUserRole(props.user['id'] + '', props.user['email'], values.userrole)
            setIsModalOpen(false)
        }
    }
    return <>
        <Button type="default" onClick={() => {
            setIsModalOpen(true)
        }}>Change Role</Button>
        <Modal confirmLoading={loading} title={"Change Role"}
            open={isModalOpen}
            onCancel={() => setIsModalOpen(false)}
            footer={null}
        >
            <ChangeRoleForm close={() => setIsModalOpen(false)} onFinish={handleFinish} user={props.user} />
        </Modal>
    </>
}

function ChangeRoleForm(props: {
    close: () => void
    user: BaseRecord
    onFinish: (values: any) => void
}) {
    return <Form
        onFinish={props.onFinish}
        initialValues={
            {
                userrole: props.user['userrole']
            }
        }
    >
        <Form.Item
            label="Role"
            name={"userrole"}
            rules={[
                {
                    required: true,
                },
            ]}
        >
            <Select>
                <Select.Option value="admin">Admin</Select.Option>
                <Select.Option value="photographer">Photographer</Select.Option>
                <Select.Option value="customer">Customer</Select.Option>
            </Select>
        </Form.Item>
        <Flex justify="flex-end" gap={8}>
            <Button type="default" onClick={props.close}>Cancel</Button>
            <Form.Item>
                <Button type="primary" htmlType="submit">Submit</Button>
            </Form.Item>
        </Flex>
    </Form>
}