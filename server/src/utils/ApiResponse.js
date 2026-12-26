export const ApiResponse = {
  ok: (res, data, message = 'Success') =>
    res.status(200).json({ success: true, message, data }),
  created: (res, data, message = 'Created') =>
    res.status(201).json({ success: true, message, data }),
  noContent: (res) => res.status(204).send(),
};