import {ShiftDTO} from "../request/shift-request";

export interface ShiftDayResponse {
    day: string;
    date: string;
    shifts: ShiftDTO[];
}
