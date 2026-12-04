import React, {useId, useRef, useState} from 'react';
import OriginalSearchBar from '@theme-original/SearchBar';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

export default function SearchBar(props) {
  const {siteConfig} = useDocusaurusContext();
  const configured = Boolean(siteConfig.themeConfig.docsearch?.askAi?.agentId);
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  function showApprovalMessage() {
    dialog.current.showModal();
    setOpen(true);
  }

  return (
    <div className={styles.toolbar}>
      <OriginalSearchBar {...props} />
      {!configured && (
        <>
          <button
            type="button"
            className={styles.askButton}
            aria-label="Ask AI"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={showApprovalMessage}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3Z" />
            </svg>
            <span className={styles.buttonLabel}>Ask AI</span>
          </button>
          <dialog
            ref={dialog}
            className={styles.approvalDialog}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onClose={() => setOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current.close();
            }}>
            <div className={styles.dialogContent}>
              <h2 id={titleId}>AI answers need owner approval</h2>
              <p id={descriptionId}>
                The application owner needs to approve AI access and finish setup.
                You can keep searching the documentation in the meantime.
              </p>
              <button type="button" className="button button--primary" onClick={() => dialog.current.close()}>
                Close
              </button>
            </div>
          </dialog>
        </>
      )}
    </div>
  );
}
