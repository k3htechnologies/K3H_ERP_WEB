import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePagination } from '@/core/hooks/usePagination';
import { DataTable, type PaginationInfo, type SortInfo, type TableColumn } from '@/ui/components/DataTable/DataTable';
import { runApiWithLoader } from '@/core/utils';
import * as E from 'fp-ts/Either';
import { useToast } from '@/core/hooks/useToast';
import type {
  AddUpdateBankListMasterRequest,
  BankListMasterData,
  FilterWithPaginationBankListMasterRequest
} from '@/features/bankListMaster/models/BankListMasterModel';

import { bankListMasterService } from '@/features/bankListMaster/services/BankListMasterService';
import { handleExportFile } from '@/core/utils/exportFile';
import { Loader } from '@/core/utils/loader';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { useDebouncedCallback } from '@/core/hooks/useDebouncedCallback';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import { getSortByParam } from '@/core/constants/sortingColumnDetails';
import { Modal } from '@/ui/components/Modal/Modal';
import { Button, Input } from '@/ui/components/forms';
import { Edit } from 'lucide-react';


const initialFormState = (): AddUpdateBankListMasterRequest => ({
  BankListMasterId: 0,
  BankName: '',
  BankCode: ''
});

const BankListMaster: React.FC = () => {

  const [bankList, setBankList] = useState<BankListMasterData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const { pagination, setPagination } = usePagination(20);
  const [sortInfo, setSortInfo] = useState<SortInfo | undefined>();
  const { addToast } = useToast();

  const [isAddUpdateModalOpen, setIsAddUpdateModalOpen] = useState(false);
  const [formData, setFormData] = useState<AddUpdateBankListMasterRequest>(() => initialFormState());
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [editingBankListMasterData, setEditingBankListMasterData] = useState<BankListMasterData | null>(null);

  const { canAction } = useMenuPermissions();

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedCallback((value: string) => {
    searchBanks(value);
  }, 350);

  const { canExport } = useMenuPermissions();

  const hasFetchedInitial = useRef(false);

  useEffect(() => {

    if (hasFetchedInitial.current) return;
    hasFetchedInitial.current = true;

    loadBanks(1);

  }, []);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const handleFieldChange = (field: keyof AddUpdateBankListMasterRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleEditBankListMaster = useCallback((row: BankListMasterData) => {
    setEditingBankListMasterData({
      ...row,
      BankName: row.BankName,
      BankCode: row.BankCode

    })
    setIsAddUpdateModalOpen(true);
  }, [])



  const loadBanks = async (page: number, searchtext?: string) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationBankListMasterRequest = {
          PageNumber: page,
          PageSize: pagination.pageSize,
          BankName: searchtext !== undefined ? searchtext : (searchTerm || undefined),
          SortBy: sortInfo ? getSortByParam(sortInfo, bankColumns) : undefined
        };

        const response = await bankListMasterService.apiCallPullBankListMaster(params);

        if (E.isRight(response)) {

          setBankList(response.right.Data);

          setPagination({
            currentPage: page,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize)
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
      'Loading Bank List'
    );
  };

  const handleAddBankList = () => {
    setFormData(initialFormState());
    setErrors({});
    setIsAddUpdateModalOpen(true);
  }

  const validateAddUpdateBankListMaster = (): {

    isValid: boolean
    errors: { [key: string]: string }

  } => {

    const newErrors: { [key: string]: string } = {}

    if (!formData.BankName?.trim()) {

      newErrors.BankName = "Bank Name is required.";

    } if (!formData.BankCode?.trim()) {

      newErrors.BankCode = "Bank Code is required.";

    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors
    }
  }

  const PushBankListMaster = (): AddUpdateBankListMasterRequest => {
    return {
      BankListMasterId: formData.BankListMasterId,
      BankName: formData.BankName,
      BankCode: formData.BankCode,
    };
  };

  const handleAddUpdateBankListMaster = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrors({})
    const validation = validateAddUpdateBankListMaster();

    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = PushBankListMaster();

        const response = await bankListMasterService.apiCallAddUpdateBankListMaster(payload);

        if (E.isRight(response)) {

          setIsAddUpdateModalOpen(false);

          const isAdd = formData.BankListMasterId === 0;

          if (isAdd) {
            const newBank = response.right.Data?.[0];
            if (newBank) {
              setBankList((prev) => [newBank, ...prev]);
            }
            setPagination({
              currentPage: pagination.currentPage,
              totalRecords: pagination.totalRecords + 1,
              totalPages: Math.ceil((pagination.totalRecords + 1) / pagination.pageSize)
            });
            addToast({ type: 'success', title: response.right.SuccessMessage[0] })
          } else {

            const updatedRecord = response.right.Data[0] as BankListMasterData;

            setBankList(prevData =>
              prevData.map(item =>
                item.BankListMasterId === formData.BankListMasterId
                  ? updatedRecord
                  : item
              )
            )
            addToast({ type: 'success', title: response.right.SuccessMessage[0] })
          }
          setEditingBankListMasterData(null);
        } else {
          addToast({ type: "error", title: response.left?.message });
        }
        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      'Add Bank List Master Name'
    )
  };

  useEffect(() => {
    if (isAddUpdateModalOpen) {
      if (editingBankListMasterData) {
        setFormData({
          BankListMasterId: editingBankListMasterData.BankListMasterId || 0,
          BankCode: editingBankListMasterData.BankCode || "",
          BankName: editingBankListMasterData.BankName
        });
      } else {
        setFormData(initialFormState());
      }
      setErrors({});
    }
  }, [isAddUpdateModalOpen, editingBankListMasterData]);



  const searchBanks = async (value: string) => {
    setSearchTerm(value);
    if (value.trim() === '') {
      loadBanks(1);
      return;
    }
    await loadBanks(1, value);
  };

  const clearSearchBanks = () => {

    debouncedSearch.cancel?.();

    setSearchTerm('');

    setSortInfo(undefined);

    loadBanks(1, '');

  };

  const handleExportBanks = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationBankListMasterRequest = {
          PageNumber: 1,
          PageSize: pagination.totalRecords,
          ExportType: exportType,
          BankName: searchTerm || undefined,
          SortBy: getSortByParam(sortInfo ?? null, bankColumns)
        };

        const response = await bankListMasterService.apiCallPullBankListMaster(params);

        handleExportFile(response, exportType, 'Bank List', addToast);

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

  const handleExportBankExcel = () => handleExportBanks('Excel');
  const handleExportBankPdf = () => handleExportBanks('PDF');

  const handlePageChange = (page: number) => {
    loadBanks(page);
  };

  const handleSortColumn = (sort: SortInfo) => {
    setSortInfo(sort);
    loadBanks(1);
  };

  const bankPaginationInfo: PaginationInfo = useMemo(
    () => ({
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
      pageSize: pagination.pageSize,
      onPageChange: handlePageChange
    }),
    [pagination.currentPage, pagination.totalPages, pagination.totalRecords, pagination.pageSize]
  );

  const bankListForTable = useMemo(() => bankList, [bankList]);

  const bankColumns = useMemo<TableColumn[]>(
    () => [
      {
        key: 'BankNameWithCode',
        label: 'Bank Name',
        width: '100',
        sortable: true,
        fixed: 'left',
        align: 'left',
        render: value => (
          value || '-'
        )
      },
      {
        key: 'actions',
        label: 'Actions',
        width: '10',
        fixed: 'right',
        align: 'center',
        render: (_value, row) => {
          if (!canAction) return null;
          return (
            <>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleEditBankListMaster(row);
                }}
                color="transparent"
                isborderRadius
                size="sm"
                style={{ color: 'blue', padding: '4px 8px ' }}
                title="Edit Bank List Master"
              >
                <Edit className="h-4 w-4" />
              </Button>
            </>
          )
        }
      }
    ],
    [handleEditBankListMaster, canAction]
  );


  return (

    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}> <div></div> </Loader>

      <TableActionToolbar
        isShowSearchBar
        searchTerm={searchTerm}
        searchPlaceholder="Search By Bank Name"
        onSearchChange={v => {
          setSearchTerm(v);
          debouncedSearch(v);
        }}
        onClearSearch={clearSearchBanks}
        isShowExportButton={canExport && bankListForTable.length > 0}
        onExportExcel={handleExportBankExcel}
        onExportPdf={handleExportBankPdf}
        exportLoading={isLoading}


        isShowAddButton={true}
        addTitle="Add"
        onAdd={handleAddBankList}


      />
      <DataTable
        data={bankListForTable}
        columns={bankColumns}
        pagination={bankPaginationInfo}
        emptyMessage="No Banks List Found"
        fixedHeight
        recordsPerPage={20}
        className="flex-1"
        sortInfo={sortInfo}
        onSort={handleSortColumn}
      />

      {/* Add Bank List Master */}
      <Modal
        isOpen={isAddUpdateModalOpen}
        onClose={() => {
          setIsAddUpdateModalOpen(false);
          setEditingBankListMasterData(null);
          setFormData(initialFormState());
          setErrors({});
        }}
        onCancel={() => {
          setIsAddUpdateModalOpen(false);
          setEditingBankListMasterData(null);
          setFormData(initialFormState());
          setErrors({});
        }}
        title={editingBankListMasterData ? 'Update Bank ' : 'Add Bank'}
        onSubmit={handleAddUpdateBankListMaster}
        saveText={editingBankListMasterData ? 'Update ' : 'Add '}
        loading={isLoading}
        size="xl"

      >

        <div className="space-y-10 p-6 bg-blue-100">
          <div className="space-y-4">

            <div>
              <Input
                label='Bank Code'
                required
                type="text"
                value={formData.BankCode ?? ''}
                onChange={(e) => handleFieldChange("BankCode", e.target.value)}
                error={errors.BankCode}
                maxLength={5}
                placeholder="Enter Bank Code Name"
              />
            </div>

            <div>
              <Input
                label='Bank Name'
                required
                type="text"
                value={formData.BankName ?? ''}
                onChange={(e) => handleFieldChange("BankName", e.target.value)}
                error={errors.BankName}
                maxLength={250}
                placeholder="Enter Bank Name"
              />

            </div>

          </div>
        </div>
      </Modal>

    </div>
  );
};

export default BankListMaster;
