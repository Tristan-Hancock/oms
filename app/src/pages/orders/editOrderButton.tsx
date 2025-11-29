import { EditOutlined } from "@ant-design/icons";
import { useDrawerForm } from "@refinedev/antd";
import { BaseRecord, useInvalidate } from "@refinedev/core";
import { Button, Drawer, Spin } from "antd";
import React from "react";
import OrdersEditForm from "./edit";

export function EditOrderButton(props: {
    id: BaseRecord["id"],

}) {
    const invalidate = useInvalidate();
    const { formProps, drawerProps, show, close, saveButtonProps, queryResult, } = useDrawerForm({
        action: "edit",
        resource: "orders",
        redirect: false,
        onMutationSuccess: () => {
            invalidate({ invalidates: ["list"], resource: "searchable_orders" })
        }
    });
    // const OrdersEditLazy = React.lazy(() => import("./edit"));

    return <>
        <Button icon={<EditOutlined />} onClick={() => {
            console.log("Edit Order Button Clicked",)
            show(props.id)
        }}></Button>
        <Drawer {...drawerProps} title="Edit" >
            {/* {
                <React.Suspense fallback={<>
                    <Spin />
                </>}>
                    <OrdersEditLazy
                        formProps={formProps}
                        saveButtonProps={saveButtonProps}
                        queryResult={queryResult}
                        hideHeaderButtons
                    />
                </React.Suspense>
            } */}
            {
                drawerProps.open &&
                <OrdersEditForm
                    formProps={formProps}
                    saveButtonProps={saveButtonProps}
                    queryResult={queryResult}
                    hideHeaderButtons
                />
            }
        </Drawer>
    </>
}
