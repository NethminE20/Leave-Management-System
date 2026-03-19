import React from "react";

type StatCardProps = {
    title: string;
    value: number;
    icon?: React.ReactNode;
};

const StatCard = ({ title, value, icon }: StatCardProps) => {
    return (
        <div className="rounded-2xl border p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <h3 className="text-2xl font-semibold">{value}</h3>
                </div>
                {icon && <div className="text-gray-600">{icon}</div>}
            </div>
        </div>
    );
};

export default StatCard;