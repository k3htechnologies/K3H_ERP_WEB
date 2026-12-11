
import * as E from 'fp-ts/Either';
import { compOffService } from '../services/CompOffServices';
import { formatDate_dd_MonthName_yy } from '@/core/utils/dateFormat';

export const fetchCompOffWorkingDropdown = async (
    pageNumber: number,
    params?: { value?: string }
) => {
    try {
        const responseEither = await compOffService.apiCallPullCompOffDates({
            PageSize: 20,
            PageNumber: pageNumber,
            EmployeeId: params?.value ? Number(params.value) : 0,
            StartDate: "2026-10-01",
            EndDate: "2026-10-31"
        });

        if (E.isLeft(responseEither)) {
            return {
                totalNumberOfRecord: 0,
                itemList: [] as { label: string; value: string }[]
            };
        }

        const apiResponse = responseEither.right;

        const itemList = (apiResponse?.Data || []).map((d: any) => ({
            label: formatDate_dd_MonthName_yy(d.AttendanceDate),
            value: String(d.EmployeeId)
        }));

        return {
            totalNumberOfRecord: apiResponse?.TotalNumberOfRecord ?? itemList.length,
            itemList
        };

    } catch (err) {
        console.error('FETCH COMP OFF DROPDOWN ERROR', err);

        return {
            totalNumberOfRecord: 0,
            itemList: [] as { label: string; value: string }[]
        };
    }
};
