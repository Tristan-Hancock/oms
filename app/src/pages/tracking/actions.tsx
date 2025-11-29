import { useForm, useSelect } from "@refinedev/antd";
import { useInvalidate, useUpdate } from "@refinedev/core";
import { Button, Form, Modal, Select } from "antd";
import { ButtonType } from "antd/es/button";
import exp from "constants";
import { randomInt } from "crypto";
import { useState } from "react";



export function UpdateStatusActionButton(props: {
    toStatus: string,
    btnText: string,
    updateValues?: any
    type?: ButtonType,
    record: any
}) {
    const { mutate, isLoading, mutateAsync } = useUpdate();
    let btnType = props.type ?? "primary"
    const invalidate = useInvalidate();
    const handleOnClick = async () => {
        await mutateAsync({
            resource: "orders",
            id: props.record.id,
            values: {
                status: props.toStatus,
                ...props.updateValues
            },
            successNotification: (data, values) => ({
                message: "Order Updated",
                description: "Order moved to " + props.toStatus,
                type: "success"
            }),
            errorNotification: (data, values) => ({
                message: "Order Update Failed",
                description: "Order status failed to update to " + props.toStatus,
                type: "error"
            }),
        })
        invalidate({ invalidates: ["list"], resource: "searchable_orders" })
    }
    return <Button type={btnType} loading={isLoading} onClick={handleOnClick}>{props.btnText}</Button>
}


export function AwaitingShipmentAction(props: {
    type?: ButtonType
    value: any
}) {
    return <UpdateStatusActionButton type={props.type} toStatus="Awaiting Shipment" btnText="Awaiting Shipment" record={props.value} />
}

export function PrecheckDoneAction(props: {
    type?: ButtonType
    value: any
}) {
    // const [isModalOpen, setIsModalOpen] = useState(false)
    // const handleOk = () => {

    //     setIsModalOpen(false)
    // }
    // return <>
    //     <Button type="primary" onClick={() => setIsModalOpen(true)}>Precheck Done</Button>
    //     <Modal title="Update"
    //         okText="Update"
    //         open={isModalOpen}
    //         onOk={handleOk}
    //         onCancel={() => setIsModalOpen(false)}>
    //         <pre>

    //             {JSON.stringify(props.value, null, 2)}
    //         </pre>
    //     </Modal>
    // </>
    return <UpdateStatusActionButton type={props.type} toStatus="Awaiting Photography" btnText="Precheck Done" record={props.value} />

}





export function ReshootAction(props: {
    type?: ButtonType
    value: any
}) {
    return <UpdateStatusActionButton type={props.type} toStatus="Awaiting Shipment" btnText="Reshoot" record={props.value} />
}
export function RevisionDone(props: {
    type?: ButtonType
    value: any
}) {
    return <UpdateStatusActionButton type={props.type}
        toStatus="Awaiting Customer Approval"
        updateValues={{ fulfilled_at: new Date().toISOString() }}
        btnText="Revision Done" record={props.value} />
}

export function StartPhotographyAction(props: {
    type?: ButtonType
    value: any
}) {
    return <UpdateStatusActionButton type={props.type} toStatus="In Photography" btnText="Start Photography" record={props.value} />
}
