import { useResource, useGetToPath, useGetIdentity, useParsed } from "@refinedev/core";
import React, { PropsWithChildren } from "react";
import { Navigate, useMatch } from "react-router-dom";
import { UserData } from "../utility/userData";

// this is to avoid navigating Customer Poral to  dashboard and vice versa
export function NavigateToCorrectDashboard(props: PropsWithChildren<{}>) {
    const identity = useGetIdentity();
    return <>
        {identity.isFetching && <div></div>}
        {identity.isFetched && <_Navigate children={props.children} user={identity.data as UserData} />}
    </>

}
function _Navigate(props: { children: React.ReactNode, user: UserData }) {
    // get url path
    const isAdminRoute = useMatch("/dashboard/*") != null;
    const isCustomerPortalRoute = useMatch("/portal/*") != null;


    if (isAdminRoute && (props.user?.app_metadata.userrole != "admin" && props.user?.app_metadata.userrole != "photographer")) {
        return <Navigate to="/portal" />;
    } else if (isCustomerPortalRoute && (props.user?.app_metadata.userrole == "admin" || props.user?.app_metadata.userrole == "photographer")) {
        return <Navigate to="/dashboard" />;
    } else {
        return <>{props.children}</>
    }
}