import React from "react";
import { IResourceComponentsProps, BaseRecord } from "@refinedev/core";
import { useTable, List, DateField, DeleteButton } from "@refinedev/antd";
import { Table, Space } from "antd";

export const RetouchersList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps } = useTable({
        syncWithLocation: true,
    });

    return (
        <List>
            <Table {...tableProps} rowKey="id">
                <Table.Column dataIndex="name" title="Name" />
                <Table.Column dataIndex="email" title="Email" />
                <Table.Column title="Actions" render={(_, record: BaseRecord) => {
                    return (
                        <Space>
                            <DeleteButton recordItemId={record.id} />
                        </Space>
                    )
                }} />
            </Table>
        </List>
    );
};
