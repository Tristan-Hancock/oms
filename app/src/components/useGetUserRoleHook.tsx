import { useGetIdentity } from "@refinedev/core";
import { UserData } from "../utility/userData";
import { useEffect, useState } from "react";

export function useGetUserRole() {
    const [userRole, setUserRole] = useState<string | undefined>();

    useEffect(() => {
        // fetch user role from server
        const user = useGetIdentity().data as UserData;
        const userRole = user.app_metadata.userrole || 'customer';
        setUserRole(userRole);
    }, []);

    return userRole;
}