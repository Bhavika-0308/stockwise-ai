import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  TrashIcon,
  TrendUpIcon,
  UploadCloudIcon,
} from '../components/Icons';
import { getFirestoreErrorMessage } from '../services/productService';
import {
  getExistingSaleKeys,
  importSalesRecords,
  subscribeToSales,
  syncNewProductsOnly,
} from '../services/salesService';
import {
  parseAndValidateSalesCsv,
  REQUIRED_CSV_COLUMNS,
  SAMPLE_CSV_CONTENT,
} from '../utils/csvSalesParser';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadSalesPage() {
  const { currentUser } = useAuth();
  const fileInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedResult, setParsedResult] = useState(null);
  const [fileError, setFileError] = useState('');

  const [syncNewProducts, setSyncNewProducts] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSummary, setUploadSummary] = useState(null);

  const [recentSales, setRecentSales] = useState([]);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesLoadError, setSalesLoadError] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setSalesLoading(true);
    setSalesLoadError('');

    const unsubscribe = subscribeToSales(
      currentUser.uid,
      (items) => {
        setRecentSales(items);
        setSalesLoading(false);
        setSalesLoadError('');
      },
      (error) => {
        setSalesLoadError(
          getFirestoreErrorMessage(
            error,
            'Could not load imported sales records from Cloud Firestore.'
          )
        );
        setSalesLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid]);

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'stockwise-sample-sales.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const processSelectedFile = async (file) => {
    if (!file) return;

    const isCsv =
      file.name.toLowerCase().endsWith('.csv') ||
      file.type === 'text/csv' ||
      file.type === 'application/vnd.ms-excel';

    if (!isCsv) {
      setFileError('Please select a valid .csv file.');
      return;
    }

    setSelectedFile(file);
    setFileError('');
    setUploadError('');
    setUploadSummary(null);
    setUploadProgress(0);

    try {
      const preview = await parseAndValidateSalesCsv(file);
      setParsedResult(preview);
    } catch (error) {
      setParsedResult(null);
      setFileError(
        error?.message || 'Unable to parse this CSV file. Please check its format.'
      );
    }
  };

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    if (isUploading) return;
    setSelectedFile(null);
    setParsedResult(null);
    setFileError('');
    setUploadError('');
    setUploadProgress(0);
    setUploadSummary(null);
  };

  const handleUploadToFirestore = async () => {
    if (!selectedFile || !currentUser?.uid) return;

    setIsUploading(true);
    setUploadError('');
    setUploadProgress(10);

    try {
      const existingKeys = await getExistingSaleKeys(currentUser.uid);
      setUploadProgress(25);

      const finalValidation = await parseAndValidateSalesCsv(
        selectedFile,
        existingKeys
      );
      setParsedResult(finalValidation);

      if (finalValidation.headerError) {
        setUploadError(finalValidation.headerError);
        setUploadProgress(0);
        return;
      }

      const validRecords = finalValidation.validRecords;
      let importedCount = 0;

      if (validRecords.length > 0) {
        importedCount = await importSalesRecords(
          currentUser.uid,
          validRecords,
          selectedFile.name,
          (batchPct) => {
            setUploadProgress(25 + Math.round(batchPct * 0.65));
          }
        );
      }

      let addedProductsCount = 0;
      if (syncNewProducts && validRecords.length > 0) {
        addedProductsCount = await syncNewProductsOnly(
          currentUser.uid,
          validRecords
        );
      }

      setUploadProgress(100);

      const totalQuantitySold = validRecords.reduce(
        (sum, row) => sum + Number(row.quantity_sold || 0),
        0
      );

      setUploadSummary({
        totalRows: finalValidation.totalRows,
        successfulImports: importedCount,
        failedRecords: finalValidation.rowErrors.length,
        totalQuantitySold,
        uploadDate: new Date().toLocaleString(),
        addedProductsCount,
      });
    } catch (error) {
      setUploadError(
        getFirestoreErrorMessage(
          error,
          'Failed to upload sales records to Cloud Firestore.'
        )
      );
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const canUpload =
    Boolean(selectedFile) &&
    Boolean(parsedResult) &&
    !parsedResult?.headerError &&
    parsedResult.totalRows > 0 &&
    !isUploading;

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Upload Sales Data</h1>
          <p className="dash-page-subtitle">
            Import historical CSV sales records directly into your Cloud
            Firestore workspace.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleDownloadSample}
        >
          <DownloadIcon size={17} />
          Download Sample CSV
        </button>
      </div>

      {/* Required Columns Guide */}
      <div className="dash-demo-banner" role="note">
        <span className="demo-pill">CSV Format</span>
        <span>
          Required columns:{' '}
          <code>{REQUIRED_CSV_COLUMNS.join(', ')}</code>
        </span>
      </div>

      {/* Upload Dropzone Card */}
      <section className="dash-card dash-section-gap">
        <div
          className={`csv-dropzone${isDragging ? ' csv-dropzone-active' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="icon-box icon-box-teal" style={{ margin: '0 auto 14px' }}>
            <UploadCloudIcon />
          </div>
          <h2 className="csv-dropzone-title">
            Drag and drop your CSV file here
          </h2>
          <p className="csv-dropzone-subtitle">
            Only <code>.csv</code> files are supported. Dates should use{' '}
            <code>YYYY-MM-DD</code> format.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            Browse Files
          </button>
        </div>

        {fileError && (
          <div className="auth-alert auth-alert-error" style={{ marginTop: 18 }} role="alert">
            <span>{fileError}</span>
          </div>
        )}

        {selectedFile && (
          <div className="csv-selected-panel">
            <div className="csv-file-row">
              <div className="csv-file-info">
                <span className="icon-box icon-box-navy" style={{ marginBottom: 0 }}>
                  <FileSpreadsheetIcon />
                </span>
                <div>
                  <div className="csv-file-name">{selectedFile.name}</div>
                  <div className="csv-file-meta">
                    {formatBytes(selectedFile.size)}
                    {parsedResult && !parsedResult.headerError
                      ? ` · ${parsedResult.totalRows} row(s) detected · ${parsedResult.validRecords.length} valid · ${parsedResult.rowErrors.length} error(s)`
                      : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRemoveFile}
                disabled={isUploading}
              >
                <TrashIcon size={16} />
                Remove File
              </button>
            </div>

            {parsedResult?.headerError && (
              <div className="auth-alert auth-alert-error" style={{ marginTop: 16 }} role="alert">
                <span>{parsedResult.headerError}</span>
              </div>
            )}

            {parsedResult && !parsedResult.headerError && parsedResult.totalRows === 0 && (
              <div className="auth-alert auth-alert-error" style={{ marginTop: 16 }} role="alert">
                <span>This CSV file contains headers but no data rows.</span>
              </div>
            )}

            {(isUploading || uploadProgress > 0) && (
              <div className="csv-progress-wrap" aria-live="polite">
                <div className="csv-progress-header">
                  <span>
                    {isUploading ? 'Uploading to Cloud Firestore...' : 'Upload complete'}
                  </span>
                  <strong>{uploadProgress}%</strong>
                </div>
                <div className="csv-progress-track">
                  <div
                    className="csv-progress-bar"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <div className="auth-alert auth-alert-error" style={{ marginTop: 16 }} role="alert">
                <span>{uploadError}</span>
              </div>
            )}

            <div className="csv-upload-actions">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  className="checkbox-input"
                  checked={syncNewProducts}
                  onChange={(event) => setSyncNewProducts(event.target.checked)}
                  disabled={isUploading}
                />
                <span>
                  Also add new products not yet in Inventory (existing inventory will
                  not be overwritten)
                </span>
              </label>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUploadToFirestore}
                disabled={!canUpload}
              >
                {isUploading && <span className="spinner" aria-hidden="true" />}
                {isUploading ? 'Importing Sales Data...' : 'Import Sales Data'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Upload Summary */}
      {uploadSummary && (
        <section className="dash-card dash-section-gap" aria-label="Upload summary">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Upload Summary</h2>
              <p className="dash-card-subtitle">
                Uploaded on <strong>{uploadSummary.uploadDate}</strong>
                {uploadSummary.addedProductsCount > 0
                  ? ` · ${uploadSummary.addedProductsCount} new product(s) added to Inventory`
                  : ''}
              </p>
            </div>
            <span className="badge badge-green">Import Completed</span>
          </div>

          <div className="dash-stats-grid" style={{ marginBottom: 0 }}>
            <StatCard
              label="Total Rows"
              value={String(uploadSummary.totalRows)}
              note="Data rows found in CSV"
              accent="navy"
              icon={<FileSpreadsheetIcon />}
            />
            <StatCard
              label="Successful Imports"
              value={String(uploadSummary.successfulImports)}
              note="Saved to Firestore sales"
              accent="green"
              icon={<CheckCircleIcon />}
            />
            <StatCard
              label="Failed Records"
              value={String(uploadSummary.failedRecords)}
              note="Skipped due to errors/duplicates"
              accent="amber"
              icon={<AlertTriangleIcon />}
            />
            <StatCard
              label="Total Quantity Sold"
              value={String(uploadSummary.totalQuantitySold)}
              note="Units across imported rows"
              accent="teal"
              icon={<TrendUpIcon />}
            />
          </div>
        </section>
      )}

      {/* Row-Specific Validation Errors */}
      {parsedResult && parsedResult.rowErrors.length > 0 && (
        <section className="dash-card dash-section-gap" aria-label="CSV validation errors">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">
                Row Validation Errors ({parsedResult.rowErrors.length})
              </h2>
              <p className="dash-card-subtitle">
                Rows with errors or duplicate records are skipped during import.
              </p>
            </div>
            <span className="badge badge-amber">Action Needed</span>
          </div>

          <div className="dash-table-wrap csv-errors-scroll">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>CSV Row</th>
                  <th>Product</th>
                  <th>Validation Error</th>
                </tr>
              </thead>
              <tbody>
                {parsedResult.rowErrors.map((err, idx) => (
                  <tr key={`${err.rowNumber}-${idx}`} className="inv-row-low-stock">
                    <td>
                      <strong>Row {err.rowNumber}</strong>
                    </td>
                    <td>{err.productName}</td>
                    <td className="csv-error-msg">{err.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Saved Sales Records from Firestore */}
      <section className="dash-card" aria-label="Saved sales records">
        <div className="dash-card-header">
          <div>
            <h2 className="dash-card-title">Imported Sales Records</h2>
            <p className="dash-card-subtitle">
              Recent records saved in Cloud Firestore under{' '}
              <code>users/{currentUser?.uid}/sales</code>
            </p>
          </div>
          <span className="badge badge-teal">{recentSales.length} shown</span>
        </div>

        {salesLoading ? (
          <div className="inv-loading-state" aria-busy="true">
            <span className="spinner spinner-lg" aria-hidden="true" />
            <p className="auth-subtitle">Loading imported sales from Cloud Firestore...</p>
          </div>
        ) : salesLoadError ? (
          <div className="auth-alert auth-alert-error" role="alert">
            <span>{salesLoadError}</span>
          </div>
        ) : recentSales.length === 0 ? (
          <EmptyState
            title="No Sales Records Imported Yet"
            description="Download the sample CSV or drop your own sales spreadsheet above to save records to Cloud Firestore."
            actionTo={null}
            secondaryAction={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadSample}
              >
                <DownloadIcon size={17} />
                Download Sample CSV
              </button>
            }
          />
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Qty Sold</th>
                  <th>Unit Price</th>
                  <th>Total Sales</th>
                  <th>Stock Snapshot</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>
                      <div className="dash-table-primary">{sale.product_name}</div>
                      {sale.sourceFile && (
                        <div className="dash-table-secondary">{sale.sourceFile}</div>
                      )}
                    </td>
                    <td>
                      <span className="inv-category-tag">{sale.category}</span>
                    </td>
                    <td>{sale.date}</td>
                    <td>
                      <strong>{sale.quantity_sold}</strong>
                    </td>
                    <td>{currencyFormatter.format(Number(sale.unit_price) || 0)}</td>
                    <td>
                      {currencyFormatter.format(
                        Number(sale.total_amount ?? sale.quantity_sold * sale.unit_price) || 0
                      )}
                    </td>
                    <td>
                      {sale.current_stock} (min {sale.minimum_stock})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
