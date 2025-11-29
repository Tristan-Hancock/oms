import React from "react";
import { IResourceComponentsProps, BaseRecord, useMany, useUpdate, useGetIdentity, useInvalidate } from "@refinedev/core";
import {
    useTable,
    List,
    EditButton,
    ShowButton,
    DateField,
    UrlField,
    TagField,
    BooleanField,
    getDefaultSortOrder,
} from "@refinedev/antd";
import { Table, Space, Dropdown, Button, MenuProps, theme, Divider, Modal, Flex, App, Badge } from "antd";
import { Typography } from "antd/lib";
import StatusText from "../../components/statusText";
import { AwaitingShipmentAction, PrecheckDoneAction, ReshootAction, RevisionDone, StartPhotographyAction } from "./actions";
import { CommentOutlined, DownOutlined, EditOutlined, EyeOutlined, MoreOutlined, UserOutlined } from "@ant-design/icons";
import { AssignPhotographerAction } from "./assignPhotographerAction";
import { RetouchingDoneAction } from "./RetouchingDoneAction";
import { Tag } from "antd"
import { CustomerNameField, UserNameField } from "../../components/fields";
import { MdCancel, MdClose } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { ShipmentArrivedAction } from "./shipmentArrivedAction";
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants";
import { CloseOrderAction } from "./CloseOrderAction";
import { RETURN_SHIPMENT_SELECT_OPTS } from "../../components/shipmentReturnSelect";
import { useGetUserRole } from "../../components/useGetUserRoleHook";
import { UserData } from "../../utility/userData";
import { PhotographyDoneAction } from "./photographyDoneAction";
import { EditOrderButton } from "../orders/editOrderButton";
import { supabaseClient } from "../../utility";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { ReviseDigitalAction } from "./reviseDigitalAction";
import { getPageSize, setPageSize } from "../../utility/preferences";
dayjs.extend(relativeTime)

const { Text, } = Typography;
type ViewLabel = 'Inbound' | 'Retouching' | 'Photo' | 'Shipping' | 'Closed'
type ViewOpts = {
    [key: string]: {
        filters: string[]
        actions?: Actions[]
    }
}

const viewOpts: ViewOpts = {
    "Inbound": {
        filters: ["Awaiting Shipment", "Awaiting Precheck"],
        actions: [
            (_, record) => record.status == "Awaiting Shipment" && <ShipmentArrivedAction key="shipment-arrived" value={record} />,
            (_, record) => record.status == "Awaiting Precheck" && <PrecheckDoneAction key="precheck-done" value={record} />,
            // (_, record) => record.status == "Awaiting Precheck" && <AwaitingShipmentAction type="default" value={record} />
        ],
    },
    "Photo": {
        filters: ["Awaiting Photography", "In Photography"],
        actions: [
            (_, record) => record.status == "Awaiting Photography" && <StartPhotographyAction key="assign-photographer" value={record} />,
            (_, record) => record.status == "In Photography" && <PhotographyDoneAction key="photographer-done" value={record} />,
        ]
    },
    "Retouching": {
        filters: ["In Retouching", "In Revision"],
        actions: [
            (_, record) => record.status == "In Retouching" && <RetouchingDoneAction key="retouching-done" value={record} />,
            (_, record) => record.status == "In Revision" && <RevisionDone key="revision-done" value={record} />,
        ]
    },
    "Shipping": {
        filters: ["Awaiting Customer Approval"],
        actions: [
            (_, record) => record.status == "Awaiting Customer Approval" && <ReviseDigitalAction key="revise-digital" value={record} />,
            (_, record) => record.status == "Awaiting Customer Approval" && <CloseOrderAction key="close" value={record} />,
            (_, record) => record.status == "Awaiting Customer Approval" && <ReshootAction key="reshoot" value={record} />,
        ]
    },
    "Closed": {
        filters: ["Closed"],
        actions: []
    }
}

type Actions = (value: any, record: BaseRecord) => React.ReactNode

export const GroupedOrders = (props: {
    group: 'Inbound' | 'Retouching' | 'Photo' | 'Shipping' | 'Closed'

}) => {
    return <List title={props.group} >
        <Flex vertical gap={10}>
            {viewOpts[props.group].filters.map((filter, index) => {
                return <FilteredOrders key={index} filter={filter} group={props.group} />
            })}
        </Flex>
    </List>
}

export const FilteredOrders = (props: {
    group: 'Inbound' | 'Retouching' | 'Photo' | 'Shipping' | 'Closed',
    filter: string
}) => {
    const { tableProps, sorters } = useTable({
        resource: "searchable_orders",
        pagination: {
            pageSize: getPageSize(props.group + ":" + props.filter),
        },
        sorters: {
            initial: [
                {
                    field: "placed",
                    order: "desc",
                }
            ]
        },
        filters: {
            permanent: [
                {
                    field: "status",
                    operator: "eq",
                    value: props.filter
                }
            ]
        },
    });

    const { data: customerData, isLoading: customerIsLoading } = useMany({
        resource: "customers",
        ids: tableProps?.dataSource?.map((item) => item?.customer_id).filter(x => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });

    const { data: notesCount, isLoading: notesCountLoading } = useMany({
        resource: "shotdirections_count",
        ids: tableProps?.dataSource?.map((item) => item?.id!).filter(x => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });

    const onChange = (pagination: any, filters: any, sorter: any, extra: any) => {
        setPageSize(props.group + ":" + props.filter, pagination.pageSize);
        tableProps.onChange && tableProps.onChange(pagination, filters, sorter, extra);
    }


    return (<>
        <h3>{props.filter}</h3>
        <Table {...tableProps} onChange={onChange} key={props.filter} rowKey="id">
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("invoice_no", sorters)}
                dataIndex="invoice_no" title="Order #" render={(value, record: any) => {
                    return <>
                        <Flex justify="space-between" align="center" >
                            <ShowButton type="link" icon={false} resource="orders" recordItemId={record.id} >{value}</ShowButton>
                            <NotesCount order_id={record.id} notesCount={(notesCount?.data || []) as any} />
                        </Flex>
                    </>
                }} />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("project", sorters)}
                dataIndex="project" title="Project" />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("customer_name", sorters)}
                dataIndex={["customer_name"]}
                title="Customer"
                render={(value, record: any) => {
                    if (customerIsLoading) {
                        return <>Loading...</>
                    } else {
                        return <CustomerNameField data={customerData?.data} id={record?.customer_id} />
                    }
                }
                }
            />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("status", sorters)}
                dataIndex="status" title="Status" render={(value: any) => <StatusText status={value} />} />
            {(props.filter == 'In Revision') &&
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("revision_start", sorters)}
                    dataIndex={["revision_start"]}
                    title="Rev. Start"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
                />
            }
            {(props.filter == 'In Revision') &&
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("revision_due", sorters)}
                    dataIndex={["revision_due"]}
                    title="Rev. Due"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
                />
            }
            {(props.filter == 'Awaiting Shipment' || props.filter == "Closed") &&
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("placed", sorters)}
                    dataIndex={["placed"]}
                    title="Placed"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
                />
            }
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("checked_in", sorters)}
                dataIndex={["checked_in"]}
                title="Checked In"
                render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
            />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("due", sorters)}
                dataIndex={["due"]}
                title="Due"
                render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
            />
            <Table.Column
                dataIndex={["assignees"]}
                title="Assignees"
                render={(values) => {
                    return values?.filter((x: any) => !!x).map((value: any) => <TagField key={value} icon={<UserOutlined />} value={value} />)
                }
                }
            />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("n_images_fulfilled", sorters)}
                dataIndex={['n_images_fulfilled']}
                title="Shots Fulfilled"
                render={(values, record: any) => {
                    return `${record.n_images_fulfilled || 0} out of ${record.n_images || 0}`
                }}
            />
            <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("fulfilled_at", sorters)}
                dataIndex={["fulfilled_at"]}
                title="Fulfilled At"
                render={(value: any) => value ? <DateField format="ll" value={value} /> : "Not set"}
            />
            {
                (props.group == 'Shipping' || props.group == 'Closed') &&
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("notice_at", sorters)}
                    dataIndex={["notice_at"]}
                    title="Notice Sent"
                    render={(value: any, record: any) => {
                        // if record.fulfilled_at is greater than 7 days, dont consider the hour, minutes, seconds, show warning color text no. of days ago. 
                        const isOlderThan7Days = record.fulfilled_at && (new Date().getTime() - new Date(record.fulfilled_at).getTime()) > 7 * 24 * 60 * 60 * 1000
                        return <Space wrap>
                            {value ? <DateField format="ll" value={value} /> : "Not sent"}
                            {!value && record.fulfilled_at && isOlderThan7Days && <Tag color="warning">fulfilled {dayjs(record.fulfilled_at).fromNow()}</Tag>}
                            {!value && <SendNoticeButton id={record.id} />}
                        </Space>
                    }
                    }
                />
            }

            {props.group == 'Shipping' && <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("portfolio_url", sorters)}
                dataIndex={["portfolio_url"]}
                title="Portfolio Url"
                render={(value: any) => <UrlField target="_blank" value={PORTFOLIO_URL_PREFIX + value} />} />}
            {props.group == 'Closed' && <Table.Column
                sorter
                defaultSortOrder={getDefaultSortOrder("return_shipment", sorters)}
                dataIndex={["return_shipment"]}
                title="Return Shipment"
                render={(value: any) => <>{RETURN_SHIPMENT_SELECT_OPTS.find(x => x.value == value)?.label || value}</>} />}
            <Table.Column
                dataIndex={["tags"]}
                title="Tags"
                render={(values: any) => {
                    return values?.filter((x: any) => !!x).map((value: any) => <TagField key={value} color="purple" value={value} />)
                }
                }
            />
            <Table.Column
                title="Actions"
                dataIndex="actions"
                render={(_, record: BaseRecord) => (
                    <Space >
                        <Space wrap>
                            {viewOpts[props.group].actions?.map((action) => action(_, record))}
                        </Space>
                        <EditOrderButton id={record.id} />
                        <TractionMoreOptions record={record} />
                    </Space>
                )}
            />
        </Table>
    </>
    );
};

function SendNoticeButton(props: {
    id: string
}) {
    const { message } = App.useApp()
    const [loading, setLoading] = React.useState(false)
    const sendReturnNotice = async (order_id: string) => {
        setLoading(true);
        const resp = await supabaseClient.rpc('send_return_notice', { order_id: order_id })
        if (resp.error) {
            message.error("Failed to send notice")
        }
        else {
            message.success("Return Notice sent")
        }
        setLoading(false);

    }
    return <>
        <Button loading={loading} onClick={() => {
            sendReturnNotice(props.id);
        }}>Send Notice</Button>
    </>
}


function TractionMoreOptions(props: {
    record: BaseRecord
}) {

    const userData = useGetIdentity().data as UserData
    const userRole = userData.app_metadata.userrole || 'customer'
    const navigate = useNavigate()
    const invalidate = useInvalidate();
    const moreActionsProps: ActionsProps = [
        {
            label: "Edit",
            icon: <EditOutlined />,
            onClick: (record: BaseRecord) => {
                navigate(`/dashboard/orders/edit/${record.id}`)
            },
            key: "edit",
        },

        {
            label: "Show",
            icon: <EyeOutlined />,
            onClick: (record: BaseRecord) => {
                navigate(`/dashboard/orders/show/${record.id}`)
            },
            key: "show"
        },

        {

            label: "Cancel",
            icon: <MdCancel />,
            onClick: (record: BaseRecord) => {
                setCancelModalVisible(true)
            },
            key: "cancel"
        },
        {

            label: "Close",
            icon: <MdClose />,
            onClick: (record: BaseRecord) => {
                setClosedModalVisible(true)
            },
            key: "close"
        }

    ]

    const { mutate, isLoading } = useUpdate();
    const [cancelModalVisible, setCancelModalVisible] = React.useState(false)
    const [closedModalVisible, setClosedModalVisible] = React.useState(false)
    const updateOrderStatus = async (id: string, toStatus: string) => {


        await mutate({
            resource: "orders",
            id: id,
            values: {
                status: toStatus,
            },
            successNotification: () => ({
                message: "Order Updated",
                description: "Order status updated to " + toStatus,
                type: "success"
            }),
            errorNotification: () => ({
                message: "Order Update Failed",
                description: "Order status failed to update to " + toStatus,
                type: "error"
            }),
        })
    }

    return <>
        < MoreActions record={props.record} actions={moreActionsProps} />
        <Modal
            open={cancelModalVisible}
            title="Cancel Order?"
            onOk={async () => {
                setCancelModalVisible(false);
                if (props.record.id) {
                    await updateOrderStatus(props.record.id.toString(), "Cancelled")
                    invalidate({ invalidates: ["list"], resource: "searchable_orders" })
                }
            }}
            onCancel={() => { setCancelModalVisible(false) }}>
            <Text>Are you sure you want to cancel this order?</Text>
        </Modal>
        <Modal
            open={closedModalVisible}
            title="Close Order?"
            onOk={async () => {
                setClosedModalVisible(false);
                if (props.record.id) {
                    await updateOrderStatus(props.record.id.toString(), "Closed")
                    invalidate({ invalidates: ["list"], resource: "searchable_orders" })
                }
            }}
            onCancel={() => { setClosedModalVisible(false) }}>
            <Text>Are you sure you want to cancel this order?</Text>
        </Modal>
    </>


}


export type ActionsProps = {
    onClick: (record: BaseRecord) => void
    label: React.ReactNode
    icon?: React.ReactNode
    key: string
    hidden?: boolean
}[]

function MoreActions(props: {
    actions: ActionsProps,
    record: BaseRecord
}) {
    const menuProps: MenuProps = {
        items: props.actions.filter((action) => !action.hidden)
            .map((action) => {
                return {
                    label: action.label,
                    icon: action.icon,
                    key: action.key,
                }
            }),
        onClick: (e) => {
            const action = props.actions.find((action) => action.key == e.key)
            if (action) {
                action.onClick(props.record)
            }
        }
    }
    const { token } = theme.useToken();
    const contentStyle: React.CSSProperties = {
        backgroundColor: token.colorBgElevated,
        borderRadius: token.borderRadiusLG,
        boxShadow: token.boxShadowSecondary,
    };

    const menuStyle: React.CSSProperties = {
        boxShadow: 'none',
    };
    return <Dropdown menu={menuProps}>
        <Button >
            <MoreOutlined />
        </Button>
    </Dropdown>
}


export function NotesCount(props: { order_id: string, notesCount: { id: number, count: number }[] }) {
    const count = props.notesCount.find(x => x.id.toString() == props.order_id)?.count || 0
    return <>
        <Badge count={count} size="small">
            <CommentOutlined />
        </Badge>
    </>
}