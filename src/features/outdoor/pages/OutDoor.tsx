import React, { useCallback, useEffect, useState, } from 'react';
import { usePagination } from '@/core/hooks/usePagination';
import { runApiWithLoader } from '@/core/utils';
import * as E from 'fp-ts/Either';
import { useToast } from '@/core/hooks/useToast';
import type {
  DeleteOutDoorRequest,
  FilterWithPaginationOutDoor,
  OutDoorMasterData,
} from '@/features/outdoor/models/OutDoorModel';
import { outDoorService } from '@/features/outdoor/services/OutDoorDataService';
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_MonthName_yy, formatTimeFromDateTime } from '@/core/utils/dateFormat';
import { Loader } from '@/core/utils/loader';
import { useNavigate } from 'react-router-dom';
import type { FilterInfo, SortInfo } from '@/ui/components/DataTable/DataTable';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { useOutDoorListState } from '@/features/outdoor/context/OutDoorListStateContext';
import { Button, Input } from '@/ui/components/forms';
import {
  BriefcaseBusiness,
  Edit,
  Trash2,
} from "lucide-react";

import { parseDocumentUrls } from "@/core/utils/documentUtils";
import { MultiImageViewer } from "@/ui/components/ImageViewer/ImageViewer";
import { handleExportFile } from '@/core/utils/exportFile';
import { getSortByParam } from '@/core/constants/sortingColumnDetails';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import { FieldItem } from '@/ui/components/forms/FieldItem';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import useDebouncedCallback from '@/core/hooks/useDebouncedCallback';
import { Modal } from '@/ui/components/Modal/Modal';
import { updateFilter } from '@/core/utils/filterHelper';
import DatePickerInput from '@/ui/components/forms/Datepicker';
import { DeleteDialog } from '@/ui/components/forms/DeleteDialog';

export const OutDoor: React.FC = () => {

  const [outDoorList, setOutDoorList] = useState<OutDoorMasterData[]>([]);
  const [selectedOutdoorId, setSelectedOutdoorId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const navigate = useNavigate();
  const { pagination, setPagination } = usePagination(10);
  const { addToast } = useToast();
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const { canAction, canExport } = useMenuPermissions();
  const { listState, updateListState, clearOutDoorContext } = useOutDoorListState();
  const { page, filters, sortInfo, searchTerm } = listState;
  const selectedOutdoor = outDoorList.find(item => item.OutdoorId === selectedOutdoorId) ?? outDoorList[0];
  const [deleteOutdoorData, setDeleteOutdoorData] = useState<OutDoorMasterData | null>(null); 4
  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    SearchOutDoor(value)
  }, 350);

  useEffect(() => {

    if (searchTerm && searchTerm.trim()) {
      loadOutDoors(page, { OutdoorCode: searchTerm.trim() }, sortInfo);
    } else {
      loadOutDoors(page, filters, sortInfo);
    }
  }, [page, filters, sortInfo, searchTerm, clearOutDoorContext]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.()
    }
  }, [debouncedSearch])

  useEffect(() => {

    if (outDoorList.length > 0) {
      const isSelectedAvailable = outDoorList.some(
        item => item.OutdoorId === selectedOutdoorId
      );

      if (!isSelectedAvailable) {
        setSelectedOutdoorId(outDoorList[0].OutdoorId);
      }
    } else {
      setSelectedOutdoorId(null);
    }
  }, [outDoorList, selectedOutdoorId]);

  const loadOutDoors = async (pageNum: number, filterParams: FilterInfo, sortInfo?: SortInfo, searchtext?: string) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationOutDoor = {
          PageNumber: pageNum,
          PageSize: pagination.pageSize,
          OutdoorId: filterParams.OutdoorId ? Number(filterParams.OutdoorId) : undefined,
          OutdoorCode: searchtext ?? filterParams.OutdoorCode ?? undefined,
          StartDate: filterParams.StartDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.StartDate) || undefined : undefined,
          EndDate: filterParams.EndDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.EndDate) || undefined : undefined,
          CompanyName: filterParams.CompanyName?.trim() || undefined,
          EmployeeName: filterParams.EmployeeName?.trim() || undefined,
          SortBy: getSortByParam(sortInfo ?? null, []),
          CanApprove: false,
          IsReport: false
        };

        const response = await outDoorService.apiCallPullOutDoor(params);

        if (E.isRight(response)) {

          setOutDoorList(response.right.Data);
          setPagination({
            currentPage: pageNum,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
          });

        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
      },
      undefined,
      'Loading Outdoor'
    );
  };

  const handleExportOutDoors = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationOutDoor = {
          PageNumber: 1,
          PageSize: pagination.totalRecords,
          StartDate: filters.StartDate || undefined,
          EndDate: filters.EndDate || undefined,
          CompanyName: filters.CompanyName?.trim() || undefined,
          SortBy: getSortByParam(sortInfo ?? null, []),
          IsReport: false,
          CanApprove: false,
          ExportType: exportType
        };

        const response = await outDoorService.apiCallPullOutDoor(params);

        handleExportFile(response, exportType, 'Outdoor', addToast);

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message || 'Export failed' });
      },
      undefined,
      'Preparing Export'
    );
  };

  const handleExportOutDoorExcel = () => handleExportOutDoors('Excel');
  const handleExportOutDoorPdf = () => handleExportOutDoors('PDF');

  const handleAddOutdoor = useCallback(() => {
    navigate("/outdoor/add");
  }, [navigate]);

  const handleEditOutdoor = useCallback((row: OutDoorMasterData) => {
    updateListState({
      outdoorId: row.OutdoorId
    })
    navigate(`/outdoor/add/${row.OutdoorId}`);
  }, [navigate, updateListState]);

  const accompaniedByList = (selectedOutdoor?.AccompaniedByName ?? "")
    .split(",")
    .map((name, index) => ({
      id: (selectedOutdoor?.AccompaniedById ?? "").split(",")[index]?.trim(),
      name: name.trim(),
    }))
    .filter(item => item.name);

  const applyFilters = () => {
    updateListState({ filters: tempFilters, page: 1 });
    loadOutDoors(1, tempFilters, sortInfo);
    setShowFilterPopup(false);
  };

  const clearFilters = () => {
    setTempFilters({});
    updateListState({ filters: {}, page: 1, searchTerm: '', sortInfo: undefined });
    loadOutDoors(1, {}, undefined);
    navigate(location.pathname, { replace: true, state: {} });
  };

  const handleFilterChange = (key: string, value: string | null) => {
    setTempFilters(prev => updateFilter(prev, key, value));
  }

  const SearchOutDoor = async (searchValue: string) => {
    updateListState({ searchTerm: searchValue });

    if (searchValue.trim() === "") {
      updateListState({ searchTerm: "", page: 1 });
      return;
    }
    updateListState({ searchTerm: searchValue, page: 1 });
    await loadOutDoors(1, filters, sortInfo, searchValue);
  };

  const clearSearchOutDoor = () => {
    debouncedSearch.cancel?.();
    updateListState({ searchTerm: "", filters: {}, page: 1 });
    setTempFilters({});
    loadOutDoors(1, { ShiftName: '' }, sortInfo, undefined);
  }

  const handleDeleteOutDoorData = async () => {

    if (!deleteOutdoorData) return

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: DeleteOutDoorRequest = {
          OutdoorId: deleteOutdoorData.OutdoorId,
          UniqueKey: deleteOutdoorData.Uniquekey
        }

        const response = await outDoorService.apiCallDeleteOutDoor(params);

        if (E.isRight(response)) {

          const newTotalRecords = pagination.totalRecords - 1;

          const newTotalPages = Math.max(1, Math.ceil(newTotalRecords / pagination.pageSize));

          let pageToShow = pagination.currentPage;

          if (pagination.currentPage > newTotalPages) {
            pageToShow = newTotalPages;
          }

          else if (outDoorList.length === 1 && pagination.currentPage > 1) {
            pageToShow = pagination.currentPage - 1;
          }
          setPagination({
            currentPage: pagination.currentPage,
            totalRecords: pagination.totalRecords - 1,
            totalPages: Math.ceil((pagination.totalRecords - 1) / pagination.pageSize)
          });

          await loadOutDoors(pageToShow, {});

          addToast({ type: 'success', title: response.right.SuccessMessage?.[0] })

          setIsConfirmationDialogBoxOpen(false);
          setDeleteOutdoorData(null);

        } else {
          addToast({ type: 'error', title: response.left.message });
          setIsConfirmationDialogBoxOpen(false);
        }
        return response;
      },
      undefined,
      (error: any) => addToast({ type: "error", title: error.message }),
      undefined,
      "Deleting OutDoor"
    );
  };

  const handleConfirmationDialogBoxOpen = useCallback((row: OutDoorMasterData) => {
    setDeleteOutdoorData(row)
    setIsConfirmationDialogBoxOpen(true)
  }, [])

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}> </Loader>

      <TableActionToolbar
        isShowSearchBar
        searchPlaceholder="Search By Outdoor ID"
        searchTerm={searchTerm}
        onSearchChange={(v) => {
          updateListState({ searchTerm: v });
          debouncedSearch(v);
        }}
        onClearSearch={clearSearchOutDoor}

        isShowAddButton={canAction}
        addTitle="Add"
        onAdd={handleAddOutdoor}

        isShowFilterButton
        filters={filters}
        onOpenFilter={() => {
          setTempFilters(filters);
          setShowFilterPopup(true);
        }}

        isShowExportButton={canExport && outDoorList.length > 0}
        onExportExcel={handleExportOutDoorExcel}
        onExportPdf={handleExportOutDoorPdf}
        exportLoading={isLoading}
      />

      <div className="grid grid-cols-12 gap-4">

        <div className="col-span-5">

          {outDoorList.length === 0 ? (
            <div>
              <NoDataView message='No OutDoor Data found' />
            </div>
          ) : (
            <div className="mb-4 ">
              {outDoorList.map((item) => {

                const isSelected = selectedOutdoorId === item.OutdoorId;

                return (
                  <div
                    key={item.OutdoorId}
                    onClick={() => setSelectedOutdoorId(item.OutdoorId)}
                    aria-pressed={isSelected}
                    className={`w-full text-left rounded-lg border p-4 mb-2 transition-all duration-200
                    ${isSelected
                        ? "bg-blue-50 border-blue-600 ring-1 ring-blue-500"
                        : "bg-white border-gray-300 hover:bg-gray-50 hover:border-blue-300"
                      }`}
                  >
                    <span className={`text-sm font-semibold rounded-lg px-1 py-1 inline-block
                   ${isSelected ? "text-[#1D2C63] bg-[#DCE1FF]" : "text-gray-600 bg-gray-100"}`}
                    >
                      {/* {item.OutdoorCode ?? "-"} */}
                      OUT-001
                    </span>

                    <h3 className={`text-md font-semibold mt-2
                   ${isSelected ? "text-blue-700" : "text-gray-700"}`}
                    >
                      {item.CompanyName ?? "-"}
                    </h3>

                    <span className="text-sm text-gray-500">
                      {formatDate_dd_MonthName_yy(item.OutDoorDate ?? "-")}
                      {" · "}
                      {formatTimeFromDateTime(item.OutDoorTime) || '-'}
                    </span>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="col-span-7">

          <div className="border border-[#33333321] rounded-lg overflow-hidden">
            <div className="bg-[#F3F0FF] px-4 py-2 border-b border-[#DDD6FE] flex items-center justify-between gap-3">

              <div className="flex items-center gap-2 min-w-0">

                <span className="text-sm font-semibold rounded-lg px-2 py-1 inline-block text-gray-600 bg-white border border-gray-400 shrink-0">
                  OUT-001 {/* {selectedOutdoor?.OutdoorCode} */}
                </span>

                <h4 className="text-sm font-semibold text-[#7C3AED] truncate">
                  {selectedOutdoor?.CompanyName}
                </h4>

              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Button
                  color="transparent"
                  isborderRadius
                  size="sm"
                  title="Edit OutDoor"
                  onClick={() => selectedOutdoor && handleEditOutdoor(selectedOutdoor)}
                  leftIcon={<Edit className="h-4 w-4" />}
                />

                <Button
                  color="transparent"
                  isborderRadius
                  size="sm"
                  style={{ color: "red" }}
                  title="Delete OutDoor"
                  onClick={() => {
                    if (selectedOutdoor) {
                      handleConfirmationDialogBoxOpen(selectedOutdoor);
                    }
                  }}
                  leftIcon={<Trash2 className="h-4 w-4" />}
                />

              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              <FieldItem label="Outdoor Date" value={formatDate_dd_MonthName_yy(selectedOutdoor?.OutDoorDate)} />
              <FieldItem label="Outdoor Time" value={formatTimeFromDateTime(selectedOutdoor?.OutDoorTime ?? "-")} />
              <FieldItem label="Department" value={selectedOutdoor?.DepartmentName ?? "-"} />
            </div>

            <div className="border-t border-gray-400 mx-4" />

            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4 p-4">
              <FieldItem label="Company Address" value={selectedOutdoor?.CompanyAddress ?? "-"} />
            </div>

            <div className="px-4 pb-3">

              <p className="text-sm text-gray-500 mb-2">
                Accompanied By
              </p>

              <div className="space-y-1.5">
                {accompaniedByList.length > 0 ? (
                  accompaniedByList.map((employee, i) => (
                    <div
                      key={employee.id || i}
                      className="flex items-center justify-between gap-3 bg-[#F5F3FF] border border-[#DDD6FE] rounded-md px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">

                        <div className="w-6 h-6 rounded-full bg-[#E9D5FF] flex items-center justify-center text-[#7C3AED] text-xs font-semibold shrink-0">
                          {employee.name.charAt(0).toUpperCase()}
                        </div>

                        <span className="text-sm font-semibold text-gray-800 truncate">
                          {employee.name}
                        </span>
                      </div>

                      <span className="text-sm text-gray-500 shrink-0 flex items-center gap-1">
                        <BriefcaseBusiness className='h-4 w-4' />
                        {selectedOutdoor.DepartmentName ?? "-"}
                      </span>

                      <span className="text-sm text-gray-500 shrink-0">
                        {`+91 ${selectedOutdoor.AccompaniedByMobileNumber ?? "-"}`}
                      </span>

                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400">-</p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-400 mx-4"></div>

            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4 p-4">
              <FieldItem label="Visit Purpose" value={selectedOutdoor?.Purpose ?? "-"} />
            </div>

            <div className="border-t border-gray-400 mx-4"></div>

            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4 p-4">
              <FieldItem label="Created By / Date" value={`${selectedOutdoor?.CreatedBy ?? "-"} / ${formatDate_dd_MonthName_yy(selectedOutdoor?.CreatedDate ?? "-")}`} />
            </div>

            <div className="border-t border-gray-400 mx-4"></div>

            <div className='p-4'>
              {selectedOutdoor?.VisitingCardURL.length > 0 && selectedOutdoor?.VisitingCardURL ? (
                <div className="inline-flex items-end gap-1 px-2 py-2 border border-blue-500 text-blue-600 rounded mt-2 text-sm font-medium cursor-pointer hover:bg-blue-50 transition">
                  <p className="break-all whitespace-normal max-w-full"> Visiting Card Document</p>
                  <MultiImageViewer
                    images={parseDocumentUrls(selectedOutdoor?.VisitingCardURL)}
                    title="Visiting Card Document"
                    isIcon={false}
                    triggerLabel="Visiting Card Document"
                  />
                </div>
              ) : (

                <div className='p-2'>
                  <h3 className='text-md font-semibold text-gray-600 '>No Document Found</h3>
                </div>

              )}
            </div>

          </div>
        </div>
      </div>

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Outdoor"
        saveText="Apply"
        cancelText="Clear"
        onCancel={clearFilters}
        onSubmit={e => {
          e.preventDefault();
          applyFilters();
        }}
        resetText=""
        size="small-half"
      >
        <div className="space-y-6">

          <Input
            type="text"
            label="Company Name"
            value={tempFilters?.CompanyName ?? ""}
            onChange={e => handleFilterChange("CompanyName", e.target.value)}
            placeholder="Enter Company Name"
          />

          <Input
            type="text"
            label="Employee Name"
            value={tempFilters?.EmployeeName ?? ""}
            onChange={e => handleFilterChange("EmployeeName", e.target.value)}
            placeholder="Enter Employee Name"
          />

          <DatePickerInput
            label='Start Date'
            value={tempFilters.StartDate || ""}
            onChange={(value) => handleFilterChange("StartDate", value || "")}
          />

          <DatePickerInput
            label='End Date'
            value={tempFilters.EndDate || ""}
            onChange={(value) => handleFilterChange("EndDate", value || "")}
          />

        </div>

      </Modal>

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {
          setIsConfirmationDialogBoxOpen(false)
          setDeleteOutdoorData(null)
        }}
        onConfirm={handleDeleteOutDoorData}
        loading={isLoading}
        pageName='OutDoor'
      />

    </div >
  );
};
export default OutDoor;