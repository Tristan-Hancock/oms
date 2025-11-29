import React from "react";
import { IResourceComponentsProps, BaseRecord } from "@refinedev/core";
import { useTable, List, DateField, DeleteButton, EditButton } from "@refinedev/antd";
import { Table, Space, Alert, Col, Row } from "antd";
import { TEMPLATES, TEMPLATE_MAP } from "../../utility/constants";

export const TemplatesList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps, tableQueryResult } = useTable({
        syncWithLocation: true,
        sorters: {
            permanent: [
                {
                    field: "id",
                    order: "desc"
                }
            ]
        }
    });
    const data = tableQueryResult?.data?.data || [];

    const missingTemplates = TEMPLATES.filter((template) => {
        return !data?.some((record: BaseRecord) => record.name === template);
    }
    );
    const morethanOneSameTemplates = [] as string[];
    new Set(data.filter((record: BaseRecord) => {
        return data?.filter((r: BaseRecord) => r.name === record.name).length > 1;
    }).map((record: BaseRecord) => record.name)).forEach((template) => {
        morethanOneSameTemplates.push(template);
    });


    return (
        <>

            <List>
                <Table {...tableProps} rowKey="id">
                    <Table.Column dataIndex="name" title="Name" />

                    <Table.Column dataIndex="subject" title="Subject" />
                    <Table.Column title="Actions" render={(_, record: BaseRecord) => {

                        return (
                            <Space>
                                <EditButton recordItemId={record.id} />
                                <DeleteButton recordItemId={record.id} />
                            </Space>
                        )
                    }} />
                </Table>
            </List>

            {missingTemplates.length > 0 && (
                <Alert
                    message="Missing Templates"
                    description={`The following templates are missing: ${missingTemplates.join(", ")}`}
                    type="warning"
                    showIcon
                />
            )}



            {morethanOneSameTemplates.length > 0 && (
                <Alert
                    style={{ marginTop: 16 }}
                    message="Duplicate Templates"
                    description={`The following templates are duplicated: ${morethanOneSameTemplates.join(", ")}`}
                    type="warning"
                    showIcon
                />
            )}
        </>

    );
};
