import { memo, type StateHookSetter, useEffect, useState } from '../../../lib/teact/teact';

import type { ApiAttachment } from '../../../api/types';

import { formatFileSize } from '../../../util/text/textFormat';
import findExactPhotoCopy, { type PhotoPair } from './helpers/findExactPhotoCopy';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Icon from '../../common/icons/Icon';
import Button from '../../ui/Button';
import Modal from '../../ui/Modal';

import styles from './AttachmentCopyReview.module.scss';

type OwnProps = {
  attachments: ApiAttachment[];
  onUpdate: StateHookSetter<ApiAttachment[]>;
};

const SUCCESS_DURATION = 2400;

const AttachmentCopyReview = ({ attachments, onUpdate }: OwnProps) => {
  const lang = useLang();
  const [match, setMatch] = useState<{ draft: ApiAttachment[]; pair: PhotoPair }>();
  const [review, setReview] = useState<PhotoPair>();
  const [detail, setDetail] = useState<ApiAttachment>();
  const [updatedDraft, setUpdatedDraft] = useState<ApiAttachment[]>();
  const pair = match?.draft === attachments ? match.pair : undefined;

  const closeReview = useLastCallback(() => {
    setDetail(undefined);
    setReview(undefined);
  });
  const closeDetail = useLastCallback(() => setDetail(undefined));

  useEffect(() => {
    setMatch(undefined);
    closeReview();
    if (attachments.length < 2) return undefined;

    const controller = new AbortController();
    const { signal } = controller;
    void findExactPhotoCopy(attachments, signal).then((result) => {
      if (result && !signal.aborted) setMatch({ draft: attachments, pair: result });
    });
    return () => controller.abort();
  }, [attachments, closeReview]);

  useEffect(() => {
    if (!updatedDraft) return undefined;
    const timeout = window.setTimeout(() => setUpdatedDraft(undefined), SUCCESS_DURATION);
    return () => window.clearTimeout(timeout);
  }, [updatedDraft]);

  const handleRemove = useLastCallback(() => {
    if (!pair || review !== pair || detail) return;
    const next = attachments.filter((item) => item !== pair.copy);
    closeReview();
    setUpdatedDraft(next);
    onUpdate((current) => (current === attachments ? next : current));
  });

  if (!pair) {
    return updatedDraft === attachments ? (
      <div className={styles.success} role="status">
        <Icon name="check" className="in-text-icon" />
        {' '}
        {lang('AttachmentCopyRemoved')}
      </div>
    ) : undefined;
  }

  const { original, copy } = pair;
  const hasDifferentNames = original.filename !== copy.filename;
  const isOpen = review === pair;

  function renderPhoto(photo: ApiAttachment) {
    const isCopy = photo === copy;
    return (
      <button type="button" className={styles.row} onClick={() => setDetail(photo)}>
        <img src={photo.blobUrl} alt="" />
        <span className={styles.label}>
          <b dir="auto">{photo.filename}</b>
          <span className={isCopy ? styles.remove : styles.keep}>
            {lang(isCopy ? 'AttachmentCopyRemove' : 'AttachmentCopyKeep')}
          </span>
        </span>
        <Icon name="next" />
      </button>
    );
  }

  return (
    <>
      <div className={styles.notice}>
        <Button size="tiny" color="translucent-primary" noForcedUpperCase onClick={() => setReview(pair)}>
          {lang('Review')}
        </Button>
        <b>{lang('AttachmentCopyFound')}</b>
        <div>{lang(hasDifferentNames ? 'AttachmentCopyNamedNotice' : 'AttachmentCopyNotice')}</div>
      </div>
      <Modal isOpen={isOpen} isSlim hasAbsoluteCloseButton onClose={closeReview}>
        <div className={styles.hero}><Icon name="copy" /></div>
        <h3 className={styles.title}>{lang('AttachmentCopyTitle')}</h3>
        <div className={styles.summary}>
          <b>{lang(hasDifferentNames ? 'AttachmentCopyRenamed' : 'AttachmentCopySame')}</b>
          <div>{lang('AttachmentCopyExplain')}</div>
        </div>
        <div className={styles.photos}>
          {renderPhoto(original)}
          {renderPhoto(copy)}
        </div>
        <p className={styles.hint}>{lang('AttachmentCopyPrivacy')}</p>
        <div className={styles.actions}>
          <Button color="gray" noForcedUpperCase onClick={closeReview}>{lang('Cancel')}</Button>
          <Button color="danger" noForcedUpperCase onClick={handleRemove}>
            <Icon name="delete" className="in-text-icon" />
            {' '}
            {lang('AttachmentCopyRemove')}
          </Button>
        </div>
      </Modal>
      <Modal isOpen={isOpen && Boolean(detail)} isSlim onClose={closeDetail}>
        {detail && (
          <div className={styles.details}>
            <img src={detail.blobUrl} alt="" />
            <h3 dir="auto">{detail.filename}</h3>
            <span className={styles.keep}>
              {lang(detail === copy ? 'AttachmentCopyDuplicate' : 'AttachmentCopyOriginal')}
            </span>
            <div className={styles.specs}>
              <div>
                <b>
                  {detail.sourceDimensions!.width}
                  {' '}
                  ×
                  {detail.sourceDimensions!.height}
                </b>
                {lang('AttachmentCopyDimensions')}
              </div>
              <div>
                <b>{formatFileSize(lang, detail.size, 0)}</b>
                {lang('AttachmentCopySize')}
              </div>
              <div>
                <b>{detail.mimeType.split('/')[1].toUpperCase()}</b>
                {lang('AttachmentCopyFormat')}
              </div>
            </div>
            <Button isText noForcedUpperCase onClick={closeDetail}>{lang('Done')}</Button>
          </div>
        )}
      </Modal>
    </>
  );
};

export default memo(AttachmentCopyReview);
