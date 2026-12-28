/**
 * Approved visitors, stored as SHA-256 hashes after name normalization.
 *
 * Never put plain visitor names in this file. To approve a name, run:
 *   node tools/hash-name.mjs "Visitor Name"
 * and add the printed hash to the list below.
 *
 * Each entry is one approved name or nickname. Matching is exact after
 * normalization (outer spaces trimmed, repeated spaces collapsed, letter case
 * ignored), so a partial name does not pass. The plain names are kept in the
 * private project notes, not in this repository.
 */
export const APPROVED_VISITOR_HASHES = Object.freeze([
  // "Yemariyam Sisay" and its short forms
  "055deb0b6a535619f7edd6e17dddd5b8843c1f34485c0cd8e5d2901c7a21a173",
  "17c03cea60f5a2b85f976014f53916ce3bd2323e6368dfdcb424b39988f46bee",
  "c6d29af828edc5d2824a64ff0bbe50a62e12f810d10ad3888fa5fac07547abe7",
  // "bersi", "bersabeh", "bersabe asrat"
  "a95471821f91500f66eddc0d222ecbe958aeab03bf0e5a696122b45376a496a8",
  "d8086ef1f6e97e814fd4f842f166506977dbafbf76acf398e230e60c34def110",
  "09e92137700540879e509ac0ae491c5fa93b72cc0d7467d85f12e9c0047dafbd",
  // "delina", "delaina", "delulu", "delina binega"
  "38a3249e03d476fd2e19a9b6397a582c18636ffc877df1fe9c02a0d9ff658ef2",
  "a75a3246dc3b83feda4ea10c8e1054b9d3c4cd734885e63dde97c9b8f0d9a2ea",
  "89b315eb8f4ac40c1fc295f02f6c62a6c2add4e9e025b123e002a5d7d97dc0c2",
  "2f06573c14633d7ba8df29bbd8a9fcefd312fbd42d35ca8ddd1f8e8a37aa9293",
  // "caleb", "caleb tilahun"
  "813a0c3c8e05421428b2e4cc7513a7d29e3e02a2567375c178f77780cf3a56ed",
  "1ce6eaeef42e8f50ad9d28690520e165bb25d074658278520414e8a322784cfc",
  // "aaron", "aron", "aaron eyoel"
  "39fdbdb8ddf75a006ffec2a3ba95c3a04ce5517c608a786ef9a042af9843bd8c",
  "a5a28cfe2786537d28d4f57d4a15fe5813a973d3d6f9b9186033b8df50fac56b",
  "3ee898e74956c7454c07abc62bd995b89d843f8baee8d10d906949eac3945568",
  // "elhan", "elhan robel"
  "0eeb4d0c0d7298fc91e9cb7574fcf485147a09d354050a27611c143cbc000a1b",
  "50d8a1d6ab1c274d0f90fe0456b5eb7389ceb70beb5db4d76e974bb653a6e4af",
  // "ruth", "rute", "rute agizaw"
  "79fe4c43a919209a10138fab243ac8e28a2b23208e16c1a1108d6913fcdc674f",
  "5f5bbf8091ffca1dae3128ed662cb30ce8e8776de4952d00caf5c905fd3fd0e2",
  "f8775a9f2f6a4547e02c3d1f5f6149c7f2345c9143e99d09d3b1b0b58a8247e1",
  // "matiyas"
  "d24cf1cb94baa0f510dadd79a28f32d9ffbfed4793c7817c0d67319c2824ba29",
  // "barkot"
  "29e850bd96fd0763f39b003f3bb638d904878e03f8c15c0d6d1d70417dd3ae89",
]);
