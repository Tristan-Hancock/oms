import React from "react";
import { IResourceComponentsProps, BaseRecord } from "@refinedev/core";
import { useTable, List, DateField, DeleteButton } from "@refinedev/antd";
import { Table, Space } from "antd";

export const TagsList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps } = useTable({
        syncWithLocation: true,
    });

    return (
        <List>
            <Table {...tableProps} rowKey="id">
                <Table.Column dataIndex="label" title="Label" />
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
