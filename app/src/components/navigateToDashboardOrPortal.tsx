import { useResource, useGetToPath, useGetIdentity } from "@refinedev/core";
import React, { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { UserData } from "../utility/userData";


export function NavigateToDashboardOrPortal() {
    const identity = useGetIdentity();
    return <>
        {identity.isFetching && <div></div>}
        {identity.isFetched && <_Navigate user={identity.data as UserData} />}
    </>

}
function _Navigate(props: { user: UserData }) {
    if ((props.user?.app_metadata.userrole as string) == "admin" || (props.user?.app_metadata.userrole as string) == "photographer") {
        return <Navigate to="/dashboard" />;
    } else {
        return <Navigate to="/portal" />;
    }
}