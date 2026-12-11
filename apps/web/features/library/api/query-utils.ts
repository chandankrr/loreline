export const QUERY_KEYS = {
  FOLDERS: {
    LIST_FOLDERS: "listFolders",
    GET_FOLDER: "getFolder",
    GET_FOLDER_BREADCRUMB: "getFolderBreadcrumb",
    GET_FOLDER_TREE: "getFolderTree",
  },
  BOOKS: {
    LIST_BOOKS: "listBooks",
    GET_BOOK: "getBook",
    DOWNLOAD_BOOK_URL: "downloadBookUrl",
  },
} as const satisfies Record<Uppercase<string>, object>;
