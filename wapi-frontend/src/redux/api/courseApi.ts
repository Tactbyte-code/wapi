import { baseApi } from "./baseApi";
import { ICourse, ICourseSection, ICourseLesson, IStudentEnrollment } from "../../types/course";

export const courseApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Courses", "CourseSections", "CourseLessons", "CourseStudents"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCourses: builder.query<{ success: boolean; data: ICourse[]; pagination?: any }, { page?: number; limit?: number; search?: string; status?: string } | void>({
        query: (params) => ({
          url: "/courses",
          params: params || {},
        }),
        keepUnusedDataFor: 300,
        providesTags: ["Courses"],
      }),

      getCourseById: builder.query<{ success: boolean; data: { course: ICourse; sections: (ICourseSection & { lessons: ICourseLesson[] })[] } }, string>({
        query: (id) => `/courses/${id}`,
        keepUnusedDataFor: 300,
        providesTags: (result, error, id) => [{ type: "Courses", id }, "CourseSections", "CourseLessons"],
      }),

      createCourse: builder.mutation<{ success: boolean; data: ICourse; message?: string }, Partial<ICourse>>({
        query: (body) => ({
          url: "/courses",
          method: "POST",
          body,
        }),
        invalidatesTags: ["Courses"],
      }),

      updateCourse: builder.mutation<{ success: boolean; data: ICourse; message?: string }, { id: string; body: Partial<ICourse> }>({
        query: ({ id, body }) => ({
          url: `/courses/${id}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: (result, error, { id }) => ["Courses", { type: "Courses", id }],
      }),

      deleteCourse: builder.mutation<{ success: boolean; message: string }, string>({
        query: (id) => ({
          url: `/courses/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Courses"],
      }),

      addSection: builder.mutation<{ success: boolean; data: ICourseSection }, { courseId: string; title: string }>({
        query: ({ courseId, title }) => ({
          url: `/courses/${courseId}/sections`,
          method: "POST",
          body: { title },
        }),
        invalidatesTags: ["CourseSections", "Courses"],
      }),

      updateSection: builder.mutation<{ success: boolean; data: ICourseSection }, { sectionId: string; body: { title?: string; order?: number } }>({
        query: ({ sectionId, body }) => ({
          url: `/courses/sections/${sectionId}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["CourseSections"],
      }),

      deleteSection: builder.mutation<{ success: boolean; message: string }, string>({
        query: (sectionId) => ({
          url: `/courses/sections/${sectionId}`,
          method: "DELETE",
        }),
        invalidatesTags: ["CourseSections", "Courses"],
      }),

      addLesson: builder.mutation<{ success: boolean; data: ICourseLesson }, { courseId: string; sectionId: string; body: Partial<ICourseLesson> }>({
        query: ({ courseId, sectionId, body }) => ({
          url: `/courses/${courseId}/sections/${sectionId}/lessons`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["CourseLessons", "CourseSections", "Courses"],
      }),

      updateLesson: builder.mutation<{ success: boolean; data: ICourseLesson }, { lessonId: string; body: Partial<ICourseLesson> }>({
        query: ({ lessonId, body }) => ({
          url: `/courses/lessons/${lessonId}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["CourseLessons", "CourseSections"],
      }),

      deleteLesson: builder.mutation<{ success: boolean; message: string }, string>({
        query: (lessonId) => ({
          url: `/courses/lessons/${lessonId}`,
          method: "DELETE",
        }),
        invalidatesTags: ["CourseLessons", "CourseSections", "Courses"],
      }),

      getAllStudents: builder.query<{ success: boolean; data: IStudentEnrollment[] }, { search?: string; courseId?: string } | void>({
        query: (params) => ({
          url: "/courses/students/all",
          params: params || {},
        }),
        providesTags: ["CourseStudents"],
      }),

      getCourseStudents: builder.query<{ success: boolean; data: IStudentEnrollment[] }, string>({
        query: (courseId) => `/courses/${courseId}/students`,
        providesTags: ["CourseStudents"],
      }),

      enrollStudentManual: builder.mutation<{ success: boolean; message: string; data?: any }, { courseId: string; name: string; phone_number: string; email?: string }>({
        query: ({ courseId, ...body }) => ({
          url: `/courses/${courseId}/students/enroll`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["CourseStudents", "Courses"],
      }),
    }),
  });

export const {
  useGetCoursesQuery,
  useGetCourseByIdQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useAddSectionMutation,
  useUpdateSectionMutation,
  useDeleteSectionMutation,
  useAddLessonMutation,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useGetAllStudentsQuery,
  useGetCourseStudentsQuery,
  useEnrollStudentManualMutation,
} = courseApi;
